import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { transformSync } from 'esbuild';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
const require = createRequire(import.meta.url);
function component(development) {
  const source=readFileSync(new URL('../../src/pages/dashboard/omnis-synthetic.tsx',import.meta.url),'utf8');
  const code=transformSync(source,{loader:'tsx',format:'cjs',jsx:'automatic',define:{'import.meta.env.DEV':String(development)}}).code;
  const module={exports:{}};
  // Execute only this repository's compiled component; no supplied model is code.
  new Function('require','module','exports',code)(require,module,module.exports);
  return module.exports.default;
}
const model={title:'Synthetic report',status:'HOLD',period:'full-term 60 months',rows:[['Actual assets','0.00'],['Markup','<script>bad()</script>']],lineage:'synthetic-source',notice:'Forecast inclusion disabled'};
test('actual React renderer escapes source values and shows period and HOLD',()=>{
  const html=renderToStaticMarkup(React.createElement(component(true),{model}));
  assert.ok(html.includes('&lt;script&gt;'));assert.ok(!html.includes('<script>'));
  for(const text of ['HOLD','60 months','Actual assets','0.00','Forecast inclusion disabled'])assert.ok(html.includes(text));
});
test('production and missing authorized read model render HOLD only',()=>{
  for(const [dev,value] of [[false,model],[true,undefined]]) {
    const html=renderToStaticMarkup(React.createElement(component(dev),{model:value}));
    assert.ok(html.includes('HOLD'));assert.ok(!html.includes('Actual assets'));
  }
});
