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
test('ecosystem drilldown labels separate scenarios and safely renders source economics',()=>{const ecosystemDetails={offers:[{offer_id:'offer-a',bank_id:'bank-a',status:'CONDITIONAL_SYNTHETIC'}],consent:{bank_id:'bank-a',version:1,status:'ACTIVE_AT_READ'},capital_projection:{bank_earnings:'12.34'},collateral_valuation:{value:'900000.00'},servicing_snapshot:{principal:'1000.00'},alternative_snapshot:{recovery:'<script>bad()</script>'}};const html=renderToStaticMarkup(React.createElement(component(true),{model:lifecycleReadModel(report),ecosystemDetails}));for(const value of ['<details>','<summary>','12.34','900000.00','Performing servicing scenario','Alternative default and recovery scenario','not additive','ACTIVE_AT_READ'])assert.ok(html.includes(value));assert.ok(!html.includes('<script>'));assert.ok(html.includes('&lt;script&gt;'));});
