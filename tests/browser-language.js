const {expect}=require('@playwright/test');

async function openLanguageSettings(page){
 const menu=page.locator('.platform-language');
 const notice=page.locator('#synapse-beta-dialog[open]');
 if(await notice.count()){
  await expect(notice.locator('.platform-language')).toBeVisible();
  return menu;
 }
 const settings=page.locator('.platform-settings');
 if(!(await settings.evaluate(element=>element.open)))await settings.locator(':scope > summary').click();
 await expect(menu).toBeVisible();
 return menu;
}

async function chooseLanguage(page,language){
 const menu=await openLanguageSettings(page);
 await menu.locator('[data-interface-language="'+language+'"]').click();
 await expect(page.locator('html')).toHaveAttribute('lang',language);
 const settings=page.locator('.platform-settings[open]');
 if(await settings.count())await settings.locator(':scope > summary').click();
}

module.exports={chooseLanguage,openLanguageSettings};
