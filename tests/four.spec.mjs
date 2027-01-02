import {test, expect} from '@playwright/test';

test.use({viewport:{width:568,height:320}, hasTouch:true, isMobile:true});
test('all four slots are selectable on a phone and survive rotation', async ({page})=>{
  const errors = [];
  page.on('pageerror', e=>errors.push(e.message));
  await page.goto('/index.html');
  await page.waitForFunction(()=>window.getPetPose && window._modeName === 'normal');
  await page.waitForTimeout(1500);
  await expect(page.locator('.stats-card')).toHaveCount(4);
  for(const [width,height] of [[568,320],[320,568],[667,375]]){
    await page.setViewportSize({width,height});
    await page.waitForFunction(w=>document.querySelector('#canvas').width===w,width);
    await page.waitForTimeout(700);
    const pets = await page.evaluate(()=>getPetPose().pets);
    expect(pets).toHaveLength(4);
    for(const [i,p] of pets.entries()){
      expect(p.x-p.w/2).toBeGreaterThanOrEqual(width*i/4-1);
      expect(p.x+p.w/2).toBeLessThanOrEqual(width*(i+1)/4+1);
      expect(p.y-p.h/2).toBeGreaterThan(80);
      expect(p.y+p.h/2).toBeLessThan(height-80);
      await page.touchscreen.tap(Math.round(p.x),Math.round(p.y));
      await expect.poll(()=>page.evaluate(()=>window.activePetIndex)).toBe(i);
    }
  }
  const state = await page.evaluate(()=>{
    PetStats.feed(3,true);
    return GAME_CONFIG.pets.map((_,i)=>PetStats.get(i).hunger);
  });
  expect(state[3]).toBeGreaterThan(state[0]+15);
  await page.click('#dressup-btn');
  for(let i=1;i<=4;i++){
    await page.getByRole('button',{name:'🐾 Character '+i,exact:true}).click();
    expect(await page.evaluate(()=>window.activePetIndex)).toBe(i-1);
  }
  expect(errors).toEqual([]);
});

test('mobile wardrobe fits all four selectors and toolbars clear the meters', async ({page})=>{
  await page.goto('/index.html');
  await page.waitForFunction(()=>window._modeName === 'normal');
  await page.click('#dressup-btn');
  const picker = page.locator('#dressup-panel > div:nth-child(2)');
  await expect(picker.locator('button')).toHaveCount(4);
  for(const [width,height] of [[568,320],[320,568],[667,375]]){
    await page.setViewportSize({width,height});
    await expect.poll(()=>picker.evaluate(row=>{
      const panel = row.parentElement.getBoundingClientRect();
      return [...row.children].every(button=>{
        const b = button.getBoundingClientRect();
        return b.left >= panel.left && b.right <= panel.right &&
          b.top >= panel.top && b.bottom <= panel.bottom;
      });
    })).toBe(true);
  }
  await page.click('#dressup-btn');
  for(const [mode,bar] of [['feed','spawn-buttons'],['troll','troll-bar']]){
    await page.click('#'+mode+'-btn');
    await expect(page.locator('#'+bar)).toBeVisible();
    const toolbar = await page.locator('#'+bar).boundingBox();
    const stats = await page.locator('#pet-stats-panel').boundingBox();
    expect(toolbar.y+toolbar.height).toBeLessThanOrEqual(stats.y);
  }
});

test('front clothing covers the head and neck without covering transparent gaps', async ({page})=>{
  await page.goto('/index.html');
  const pixels = await page.evaluate(()=>{
    const patch = (color,x,y,w,h)=>{
      const c=document.createElement('canvas');
      c.width=851; c.height=1134;
      const ctx=c.getContext('2d');
      ctx.fillStyle=color;
      ctx.fillRect(x,y,w,h);
      return c;
    };
    // Deliberately overlap the neck, torso and head so a wrong pass is visible.
    const doll=new window.PetRagdoll.Ragdoll();
    doll.layout(1);
    doll.box.x=0;
    doll.box.y=window.RAGDOLL_CONFIG.SOLE_Y-1134;
    doll.snapToPose();
    const body=patch('blue',350,600,150,250);
    const head=patch('red',350,420,150,220);
    const cloth=patch('lime',400,500,50,300);
    const target=patch('white',0,0,851,1134).getContext('2d');
    doll.buildArt({body,head},cloth,1);
    doll.draw(target,0,0,1);
    const pixel=(x,y)=>Array.from(target.getImageData(x,y,1,1).data);
    return [pixel(425,550),pixel(425,622),pixel(425,720),pixel(380,550)];
  });
  expect(pixels).toEqual([[0,255,0,255],[0,255,0,255],[0,255,0,255],[255,0,0,255]]);
});
