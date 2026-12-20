import { test, expect } from '@playwright/test';

for (const theme of ['light', 'dark']) {
  test.describe(theme, () => {
    test.use({ colorScheme: theme });

    test.beforeEach(async ({ page }) => {
      await page.goto('http://localhost:8000/commun/composants/gantt/1.1.0/recette.html');
      await page.waitForFunction(() => !!window.g);
    });

    const cell = (p,n) => p.locator(`[data-column="j${n}"]`);
    const tool = (p,t) => p.locator('.c2-gantt__tools').getByRole('button',{name:t,exact:true});
    const cells = p => p.evaluate(() => g.getCells());
    const place = async (p,t,n) => {
      await tool(p,t).click();
      await cell(p,n).click();
    };
    const drag = async (p,a,b) => {
      const start = await cell(p,a).boundingBox();
      const end = await cell(p,b).boundingBox();
      await p.mouse.move(start.x+start.width/2,start.y+start.height/2);
      await p.mouse.down();
      await p.mouse.move(end.x+end.width/2,end.y+end.height/2,{steps:30});
      await p.mouse.up();
    };

    test('C01 Placement', async ({page:p}) => {
      await place(p,'T1',1);
      expect(await cells(p)).toEqual([['tech','j1','T1']]);
    });

    test('C02 Remplacement', async ({page:p}) => {
      await place(p,'T1',1);
      await place(p,'T2',1);
      expect(await cells(p)).toEqual([['tech','j1','T2']]);
    });

    test('C03 Effacement', async ({page:p}) => {
      await place(p,'T1',1);
      await place(p,'Effacer',1);
      expect(await cells(p)).toEqual([]);
    });

    for (const [id,a,b] of [['C04',1,4],['C05',4,1]]) {
      test(id+' Balayage', async ({page:p}) => {
        await tool(p,'T1').click();
        await drag(p,a,b);
        expect(await cells(p)).toEqual([
          ['tech','j1','T1'],
          ['tech','j2','T1'],
          ['tech','j4','T1']
        ]);
        expect(await p.evaluate(() => events)).toBe(1);
      });
    }

    test('C06 Verrouillage', async ({page:p}) => {
      await expect(cell(p,3)).toBeDisabled();
      await tool(p,'T1').click();
      await drag(p,1,4);
      expect(await cell(p,3).getAttribute('aria-pressed')).toBe('false');
    });

    test('C07 JSON et P2', async ({page:p}) => {
      await p.evaluate(() => {
        window.inputs=0;
        field.addEventListener('input',()=>inputs++);
      });
      await place(p,'T1',1);
      const result=await p.evaluate(() => ({
        json:JSON.parse(field.value),events,inputs
      }));
      expect(result.json.format).toBe('c2-gantt-cells');
      expect(result.json.version).toBe(2);
      expect(result.json.cells).toEqual([['tech','j1','T1']]);
      expect(result.events).toBe(1);
      expect(result.inputs).toBe(1);
    });

    test('C08 Restauration', async ({page:p}) => {
      await place(p,'T2',2);
      await p.evaluate(() => setup('tasks',field.value));
      expect(await cells(p)).toEqual([['tech','j2','T2']]);
      expect(await p.evaluate(() => events)).toBe(0);
    });

    test('C09 Lecture seule', async ({page:p}) => {
      await place(p,'T1',1);
      await p.evaluate(() => g.setReadOnly(true));
      await expect(cell(p,1)).toBeDisabled();
      await expect(tool(p,'T1')).toBeDisabled();
      expect(await cells(p)).toEqual([['tech','j1','T1']]);
    });

    test('C10 Mode coches V1', async ({page:p}) => {
      await p.evaluate(() => setup('checks'));
      await cell(p,1).click();
      const value=await p.evaluate(() => JSON.parse(field.value));
      expect(value.version).toBe(1);
      expect(value.cells).toEqual([['tech','j1']]);
      await cell(p,1).click();
      expect(await cells(p)).toEqual([]);
    });

    test('C11 Annulation', async ({page:p}) => {
      await tool(p,'T1').click();
      const b=await cell(p,1).boundingBox();
      await p.mouse.move(b.x+b.width/2,b.y+b.height/2);
      await p.mouse.down();
      await cell(p,1).evaluate(el => {
        for(let id=1;id<=10;id++){
          if(el.hasPointerCapture(id)){
            el.dispatchEvent(new PointerEvent('pointercancel',{
              bubbles:true,pointerId:id
            }));
          }
        }
      });
      await p.mouse.up();
      expect(await cells(p)).toEqual([]);
      expect(await p.evaluate(() => events)).toBe(0);
    });

    test('C12 Clavier', async ({page:p}) => {
      await tool(p,'T1').click();
      await cell(p,1).focus();
      await p.keyboard.press('Space');
      expect(await cells(p)).toEqual([['tech','j1','T1']]);
      await tool(p,'Effacer').click();
      await cell(p,1).focus();
      await p.keyboard.press('Enter');
      expect(await cells(p)).toEqual([]);
    });
  });
}
