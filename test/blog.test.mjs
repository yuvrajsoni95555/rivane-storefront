import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

test('post bodies format safely',()=>{
 const ctx={escapeHtml:s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))};
 vm.createContext(ctx);vm.runInContext(readFileSync('blog.js','utf8')+';this.render=renderPostBody',ctx);
 const html=ctx.render('Intro **bold**\n\n## Head\n- one\n- two\n\n<img src=x onerror=alert(1)> [shop](shop.html) [bad](javascript:alert(1))');
 assert.match(html,/<p>Intro <strong>bold<\/strong><\/p>/);
 assert.match(html,/<h2>Head<\/h2><ul><li>one<\/li><li>two<\/li><\/ul>/);
 assert.match(html,/&lt;img src=x onerror=alert\(1\)&gt;/);
 assert.match(html,/<a href="shop.html">shop<\/a>/);
 assert.doesNotMatch(html,/javascript:/);
});
