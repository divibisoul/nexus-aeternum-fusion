import assert from 'node:assert/strict';
import {test} from 'node:test';
import {saraMeshPlan} from './SaraMeshRouting.ts';
test('active preserves exact CCRO and legacy operation identity without new direct routes',()=>{
 for (const op of ['describe','validate','transition','reopen']){
  const cap='sara.ccro.'+op+'@1.0.0';
  assert.equal(saraMeshPlan(cap,'active','').capability,cap);
  assert.equal(saraMeshPlan(cap,'active','').route,'mesh');
  assert.throws(()=>saraMeshPlan(cap,'direct',''),/SARA_MESH_NOT_SELECTED/);
  assert.throws(()=>saraMeshPlan('sara.ccro.'+op,'active',''),/SARA_VERSION_REQUIRED/);
 }
 assert.equal(saraMeshPlan('sara.cycle','active','').capability,'sara.cycle@1.0.0');
 assert.equal(saraMeshPlan('sara.cycle','direct','').route,'legacy-direct');
 assert.throws(()=>saraMeshPlan('sara.continuity.recover@1.0.0','active',''),/SARA_SCOPE_DENIED/);
});
test('canary selects exact version and shadow never repeats POST',()=>{
 assert.equal(saraMeshPlan('sara.state','shadow','').shadow,true);
 assert.equal(saraMeshPlan('sara.cycle','shadow','').shadow,false);
 assert.equal(saraMeshPlan('sara.ccro.validate@1.0.0','canary','sara.ccro.validate@1.0.0').route,'mesh');
 assert.throws(()=>saraMeshPlan('sara.ccro.validate@1.0.0','canary','sara.ccro.validate'),/SARA_MESH_NOT_SELECTED/);
});
