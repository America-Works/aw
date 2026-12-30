// Run from web/ with node --test tests/state-release.test.cjs
const {test} = require('node:test')
const assert = require('node:assert/strict')
require('tsx/cjs')
const {getOffices} = require('../utils/content.ts')
test('Milwaukee service switches at midnight Central without changing other offices',()=>{
 const before=getOffices({asOf:new Date('2027-01-01T05:59:59Z')})
 const after=getOffices({asOf:new Date('2027-01-01T06:00:00Z')})
 const wi=offices=>offices.filter(x=>x.stateCode==='WI').map(x=>x.slug)
 assert.deepEqual(wi(before),['27-milwaukee'])
 assert.deepEqual(wi(after),['34-milwaukee-northern','35-milwaukee-southern','36-milwaukee-west-central'])
 assert.deepEqual(before.filter(x=>x.stateCode!=='WI'),after.filter(x=>x.stateCode!=='WI'))
})