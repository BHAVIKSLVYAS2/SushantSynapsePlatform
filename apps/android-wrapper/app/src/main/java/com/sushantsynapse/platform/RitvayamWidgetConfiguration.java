package com.sushantsynapse.platform;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProviderInfo;
import android.content.ComponentName;
import android.content.Intent;
import android.os.Bundle;
import android.os.Build;
import android.view.WindowInsets;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.Spinner;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import org.json.JSONObject;

public final class RitvayamWidgetConfiguration extends Activity {
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        setResult(RESULT_CANCELED);
        int id = getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,
                AppWidgetManager.INVALID_APPWIDGET_ID);
        AppWidgetManager manager = AppWidgetManager.getInstance(this);
        AppWidgetProviderInfo info = manager.getAppWidgetInfo(id);
        if (info == null || !new ComponentName(this, RitvayamWidget.class).equals(info.provider)) {
            finish();
            return;
        }
        Intent result = new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
        setResult(RESULT_CANCELED, result);
        setContentView(R.layout.ritvayam_widget_configuration);
        if (Build.VERSION.SDK_INT >= 30) {
            findViewById(R.id.ritvayam_configuration_root).setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return insets;
            });
        }
        JSONObject cities = RitvayamWidget.cities(this);
        List<String> ids = new ArrayList<>();
        cities.keys().forEachRemaining(ids::add);
        ids.sort(Comparator.comparing(cities::optString));
        List<String> labels = new ArrayList<>();
        labels.add(getString(R.string.ritvayam_choose_city));
        for (String cityId : ids) labels.add(cities.optString(cityId));

        Spinner city = findViewById(R.id.ritvayam_city_select);
        ArrayAdapter<String> adapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_item, labels);
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        city.setAdapter(adapter);
        String key = Integer.toString(id);
        city.setSelection(ids.indexOf(RitvayamWidget.preferences(this).getString(key, "")) + 1);
        Button save = findViewById(R.id.ritvayam_city_save);
        save.setEnabled(!ids.isEmpty());
        save.setOnClickListener(view -> {
            int selected = city.getSelectedItemPosition();
            if (selected <= 0) {
                city.performClick();
                return;
            }
            RitvayamWidget.preferences(this).edit().putString(key, ids.get(selected - 1)).apply();
            RitvayamWidget.render(this, manager, id, manager.getAppWidgetOptions(id));
            setResult(RESULT_OK, result);
            finish();
        });
    }
}
