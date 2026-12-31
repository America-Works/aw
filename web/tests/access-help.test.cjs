const {test} = require('node:test')
const assert = require('node:assert/strict')
require('tsx/cjs')
const {handleStateMessage, withAccessHelp} = require('../app/api/chat/stateChat.ts')
const {getOffices} = require('../utils/content.ts')
const {attributes} = require('front-matter')(require('node:fs').readFileSync('content/states/wisconsin.md','utf8'))
const ctx = {section:{...attributes, slug:'wisconsin'}, offices:getOffices().filter(o => o.stateCode === 'WI'), faqs:[]}
const form = '(/wisconsin/apply#request-help)'
const call = '(tel:2622902299)'
function check(text) {
  for (const link of [form, call]) assert.equal(text.split(link).length, 2, text)
}
test('CMS sign-up offers both options even if instructions omit help', async () => {
  for (const applyInstructions of [attributes.applyInstructions, 'Apply on ACCESS.']) {
    const result = await handleStateMessage({...ctx, section:{...ctx.section,applyInstructions}}, 'STATE_START', {}, 'sign_up')
    check(result.reply)
  }
})
test('support for application, upload, account and benefit referrals is idempotent', () => {
  for (const text of ['Apply on ACCESS.', 'Upload at [the portal](https://access.wisconsin.gov/).', 'Log into your Access account.', 'Check benefits on MyACCESS.', 'Use [Access](https://ACCESS.WISCONSIN.GOV).']) {
    const answer = withAccessHelp(ctx,text)
    check(answer)
    assert.match(answer, /at no cost/)
    assert.equal(withAccessHelp(ctx,answer),answer)
  }
})
test('partial offers and office contact card do not repeat links', () => {
  for (const link of [form, call]) check(withAccessHelp(ctx,`Apply on ACCESS. [Help]${link}`))
  check(withAccessHelp(ctx, 'Use ACCESS.', true) + call)
})
test('ordinary access, Job Access Loans, and other states are unaffected', () => {
  for (const text of ['Get access to training.', 'Do you have internet access?', 'Job Access Loans', 'ACCESS TO SERVICES']) assert.equal(withAccessHelp(ctx,text),text)
  assert.equal(withAccessHelp({...ctx,section:{slug:'ohio',code:'OH'}},'Visit ACCESS.'),'Visit ACCESS.')
})
test('Wisconsin sign-up gives ACCESS first, then a tap-to-call bullet and office directions', async () => {
  const {reply} = await handleStateMessage(ctx, 'STATE_START', {}, 'sign_up')
  const bullets = reply.split('\n').filter(line => line.startsWith('- '))
  assert.match(reply, /^Apply online at \[access\.wisconsin\.gov\]/)
  assert.ok(bullets[0].includes(call))
  assert.ok(bullets[1].includes('](/wisconsin/offices)'))
  assert.match(bullets[1], /A staff member can sit down with you and help you fill out your ACCESS application/)
  assert.match(bullets[1], /appointment/)
  assert.ok(reply.includes(form))
})
