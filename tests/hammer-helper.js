import assert from 'node:assert/strict'
import {storeItem} from '../dist/gear.js'
import {at} from '../dist/world.js'

export function demolish(s,o){
 const d=s.data
 assert.ok(!s.recover)
 if(!d.inv.hammer)storeItem(d,'hammer',1)
 s.order(o.x,o.y,'hammer')
 for(let i=0;s.target&&i<500;i++)s.tick(.02)
 assert.ok(!s.target)
 assert.ok(!at(d.w,o.x,o.y))
}
