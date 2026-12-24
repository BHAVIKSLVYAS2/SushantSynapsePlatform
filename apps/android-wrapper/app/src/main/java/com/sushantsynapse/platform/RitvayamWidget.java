package com.sushantsynapse.platform;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.RemoteViews;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

public final class RitvayamWidget extends AppWidgetProvider {
    static final String OPEN_ACTION = "com.sushantsynapse.platform.OPEN_RITVAYAM";
    private static final ZoneId IST = ZoneId.of("Asia/Kolkata");
    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("EEE, d MMM yyyy", Locale.ENGLISH);
    private static final DateTimeFormatter CLOCK = DateTimeFormatter.ofPattern("HH:mm", Locale.ENGLISH).withZone(IST);
    private static final String CITY_FOLDER = "ritvayam-cities/";
    private static JSONObject calendar;
    private static LocalDate cachedDate;
    private static final Map<String, JSONObject> cityDays = new HashMap<>();

    @Override public void onUpdate(Context context, AppWidgetManager manager, int[] widgetIds) {
        for (int widgetId : widgetIds) render(context, manager, widgetId, manager.getAppWidgetOptions(widgetId));
    }

    @Override public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager,
            int widgetId, Bundle options) {
        render(context, manager, widgetId, options);
    }

    @Override public void onDeleted(Context context, int[] widgetIds) {
        SharedPreferences.Editor editor = preferences(context).edit();
        for (int widgetId : widgetIds) editor.remove(Integer.toString(widgetId));
        editor.apply();
    }

    static SharedPreferences preferences(Context context) {
        return context.getSharedPreferences("ritvayam_widgets", Context.MODE_PRIVATE);
    }

    static JSONObject cities(Context context) {
        return readAsset(context, CITY_FOLDER + "index.json");
    }

    static void render(Context context, AppWidgetManager manager, int widgetId, Bundle options) {
        Instant now = Instant.now();
        LocalDate date = now.atZone(IST).toLocalDate();
        String key = Integer.toString(widgetId);
        String cityId = preferences(context).getString(key, "");
        String city = cities(context).optString(cityId, "");
        if (calendar == null) calendar = readAsset(context, "ritvayam-noon.json");
        JSONObject day = calendar.optJSONObject(date.toString());
        JSONObject timing = city.isEmpty() || day == null ? null : cityDay(context, date, cityId);
        int height = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT);
        boolean compact = height > 0 && height < 250;

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.ritvayam_widget);
        put(views, R.id.widget_date, context.getString(R.string.ritvayam_widget_basis, DATE.format(date)));
        if (city.isEmpty()) {
            put(views, R.id.widget_status, context.getString(R.string.ritvayam_widget_setup));
        } else {
            put(views, R.id.widget_city, city);
            views.setContentDescription(R.id.widget_city, context.getString(R.string.ritvayam_change_city, city));
            if (day == null || timing == null) {
                put(views, R.id.widget_status, context.getString(R.string.ritvayam_widget_unavailable));
            } else if (compact) {
                put(views, R.id.widget_status, context.getString(R.string.ritvayam_widget_resize));
            } else {
                views.setViewVisibility(R.id.widget_status, View.GONE);
                views.setViewVisibility(R.id.widget_data, View.VISIBLE);
                renderTimings(context, views, day, timing, date.atStartOfDay(IST).toInstant(), now);
            }
        }

        Intent open = new Intent(context, MainActivity.class).setAction(OPEN_ACTION)
                .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        views.setOnClickPendingIntent(R.id.widget_root,
                PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_IMMUTABLE));
        Intent configure = new Intent(context, RitvayamWidgetConfiguration.class)
                .setAction(AppWidgetManager.ACTION_APPWIDGET_CONFIGURE)
                .putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId);
        views.setOnClickPendingIntent(R.id.widget_city,
                PendingIntent.getActivity(context, widgetId, configure, PendingIntent.FLAG_IMMUTABLE));
        manager.updateAppWidget(widgetId, views);
    }

    private static void renderTimings(Context context, RemoteViews views, JSONObject day, JSONObject timing,
            Instant midnight, Instant now) {
        String missing = context.getString(R.string.ritvayam_widget_missing);
        put(views, R.id.widget_tithi, timing.isNull("tithi")
                ? context.getString(R.string.ritvayam_widget_boundary)
                : context.getString(R.string.ritvayam_widget_tithi, timing.optString("tithi").replaceFirst("^tithi: ", "")));
        put(views, R.id.widget_month, context.getString(R.string.ritvayam_widget_month,
                day.isNull("samvat") ? missing : day.optString("samvat"), day.optString("month", missing)));
        JSONArray sun = timing.optJSONArray("sun"), moon = timing.optJSONArray("moon");
        put(views, R.id.widget_sun, context.getString(R.string.ritvayam_widget_sun,
                time(sun.opt(0), midnight, missing), time(sun.opt(1), midnight, missing)));
        put(views, R.id.widget_moon, context.getString(R.string.ritvayam_widget_moon,
                time(moon.opt(0), midnight, missing), time(moon.opt(1), midnight, missing)));
        put(views, R.id.widget_rahu, context.getString(R.string.ritvayam_widget_rahu,
                range(timing.optJSONArray("rahu"), midnight, missing)));
        put(views, R.id.widget_gulika, context.getString(R.string.ritvayam_widget_gulika,
                range(timing.optJSONArray("gulika"), midnight, missing)));
        put(views, R.id.widget_mandi, context.getString(R.string.ritvayam_widget_mandi,
                time(timing.opt("mandi"), midnight, missing)));
        JSONArray periods = timing.optJSONArray("periods");
        long elapsed = now.toEpochMilli() - midnight.toEpochMilli();
        for (int i = 0; i < periods.length(); i++) {
            JSONArray slot = periods.optJSONArray(i);
            if (elapsed >= slot.optLong(0) && elapsed < slot.optLong(1)) {
                put(views, R.id.widget_choghadiya, context.getString(R.string.ritvayam_widget_choghadiya,
                        slot.optString(2), range(slot, midnight, missing)));
                return;
            }
        }
        put(views, R.id.widget_choghadiya, context.getString(R.string.ritvayam_widget_choghadiya, missing, missing));
    }

    private static JSONObject cityDay(Context context, LocalDate date, String id) {
        if (!date.equals(cachedDate)) {
            cityDays.clear();
            cachedDate = date;
        }
        if (!cityDays.containsKey(id)) cityDays.put(id, readAsset(context, CITY_FOLDER + id + ".json").optJSONObject(date.toString()));
        return cityDays.get(id);
    }

    private static JSONObject readAsset(Context context, String name) {
        try (InputStream input = context.getAssets().open(name);
             ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[8192];
            int count;
            while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
            return new JSONObject(new String(output.toByteArray(), StandardCharsets.UTF_8));
        } catch (java.io.IOException | JSONException error) {
            Log.w("RitvayamWidget", "Calendar asset unavailable", error);
            return new JSONObject();
        }
    }

    private static void put(RemoteViews views, int field, String value) {
        views.setTextViewText(field, value);
    }

    private static String time(Object offset, Instant midnight, String missing) {
        return offset instanceof Number ? CLOCK.format(midnight.plusMillis(((Number) offset).longValue())) : missing;
    }

    private static String range(JSONArray offsets, Instant midnight, String missing) {
        return offsets == null ? missing : time(offsets.opt(0), midnight, missing) + "–" + time(offsets.opt(1), midnight, missing);
    }
}
