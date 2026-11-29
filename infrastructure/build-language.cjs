const path=require('node:path'),{buildSync}=require('esbuild');
function buildLanguage(){
 const ui=path.resolve(__dirname,'../packages/ui');
 const options={bundle:true,platform:'browser',target:'es2022',minify:true,charset:'utf8'};
 buildSync({...options,entryPoints:[path.join(ui,'language-runtime.js')],outfile:path.join(ui,'language.js'),format:'iife',external:['/shared/language-copy.mjs']});
 buildSync({...options,entryPoints:[path.join(ui,'language-copy-data.mjs')],outfile:path.join(ui,'language-copy.mjs'),format:'esm'});
}
if(require.main===module)buildLanguage();module.exports={buildLanguage};
