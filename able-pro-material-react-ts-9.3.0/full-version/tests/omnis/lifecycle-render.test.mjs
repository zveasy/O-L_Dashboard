import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {transformSync} from 'esbuild';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {lifecycleReadModel} from '../../src/integrations/omnis/lifecycleReadModel.mjs';
const require=createRequire(import.meta.url);
function component(dev){const source=readFileSync(new URL('../../src/pages/dashboard/omnis-lifecycle.tsx',import.meta.url),'utf8');const code=transformSync(source,{loader:'tsx',format:'cjs',jsx:'automatic',define:{'import.meta.env.DEV':String(dev)}}).code;const module={exports:{}};new Function('require','module','exports',code)(require,module,module.exports);return module.exports.default;}
const report=JSON.parse(readFileSync(new URL('../../src/integrations/omnis/__fixtures__/lifecycle-v1.synthetic.json',import.meta.url)));
test('actual React renderer escapes risk source and preserves HOLD and IDs',()=>{const model=lifecycleReadModel(report);model.riskEvents.push('<script>bad()</script>');const html=renderToStaticMarkup(React.createElement(component(true),{model}));assert.ok(html.includes('&lt;script&gt;'));assert.ok(!html.includes('<script>'));for(const v of ['HOLD',report.context.case_id,report.context.equipment_asset_id,'0.00'])assert.ok(html.includes(v));});
test('production or missing authorized model renders only HOLD',()=>{for(const [dev,model] of [[false,lifecycleReadModel(report)],[true,undefined]]){const html=renderToStaticMarkup(React.createElement(component(dev),{model}));assert.ok(html.includes('HOLD'));assert.ok(!html.includes(report.context.case_id));}});
