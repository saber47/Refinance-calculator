import {test,expect} from '@playwright/test';
test('advanced chart renders and redraws without browser errors',async({page})=>{
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.locator('#advancedToggle').check();
 const chart=page.locator('#chart');
 await expect.poll(()=>chart.evaluate(canvas=>{
  const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
  return pixels.some((value,index)=>index%4===3&&value>0);
 })).toBe(true);
 const initial=await chart.evaluate(canvas=>canvas.toDataURL());
 await page.locator('#horizon').evaluate(input=>{input.value='20';input.dispatchEvent(new Event('input',{bubbles:true}))});
 await expect.poll(()=>chart.evaluate(canvas=>canvas.toDataURL())).not.toBe(initial);
 expect(errors).toEqual([]);
});
test('basic results load and advanced toggle works',async({page})=>{await page.goto('/');await expect(page.locator('#wealth')).not.toHaveText('—');await expect(page.locator('#advancedResults')).toBeHidden();await page.locator('#advancedToggle').check();await expect(page.locator('#advancedResults')).toBeVisible();await expect(page.locator('#investmentWealth')).not.toHaveText('—')});
test('0% investment matches basic net financial gain',async({page})=>{await page.goto('/');await page.locator('#advancedToggle').check();await page.locator('#ret').fill('0');await expect(page.locator('#investmentWealth')).toHaveText(await page.locator('#wealth').innerText());await expect(page.locator('#wealthBE')).toHaveText(await page.locator('#financialBE').innerText())});
test('horizon extends through longer mortgage',async({page})=>{await page.goto('/');await expect(page.locator('#horizon')).toHaveAttribute('max','30');await page.locator('#horizon').evaluate(el=>{el.value='30';el.dispatchEvent(new Event('input',{bubbles:true}))});await expect(page.locator('#oldBalance')).toHaveText('$0');await expect(page.locator('#newBalance')).toHaveText('$0')});
test('financed fees show N/A for upfront break-even',async({page})=>{await page.goto('/');await page.locator('#feeMode').selectOption('financed');await expect(page.locator('#cashBE')).toContainText('N/A');await page.locator('#advancedToggle').check();await expect(page.locator('#investmentCashBE')).toContainText('N/A')});
