import { expect, test } from '@playwright/test';
import { COURT, HD, closeOpened, enterHall, evidence, judged, newHv, openTemple, seesName, tapWorld, waitStill } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-11.1] TC-073 Một in "Sân chùa", Hai in "Chánh điện": each sees only the HVs of the same area', async ({ browser }) => {
  test.setTimeout(180_000);
  const mot = await newHv(browser, { viewport: HD });
  const hai = await newHv(browser, { viewport: HD });
  // a third HV (Ba) in the courtyard with Một, as the positive check of "cùng khu vực"
  const ba = await newHv(browser, { viewport: HD });
  await openTemple(mot.page);
  await openTemple(hai.page);
  await enterHall(hai.page);
  await openTemple(ba.page);
  // Ba and Một walk in the courtyard (each walk is an event the others' scenes draw)
  await tapWorld(ba.page, { x: COURT.x0 + 4, z: 3 });
  await waitStill(ba.page);
  await tapWorld(mot.page, { x: COURT.x1 - 4, z: 3 });
  await waitStill(mot.page);
  await mot.page.waitForTimeout(1000);
  // 1. Quan sát
  const view = {
    'Một sees Ba (court)': await seesName(mot.page, ba.name),
    'Một sees Hai (hall)': await seesName(mot.page, hai.name),
    'Hai sees Một (court)': await seesName(hai.page, mot.name),
    'Hai sees Ba (court)': await seesName(hai.page, ba.name),
    'Ba sees Một (court)': await seesName(ba.page, mot.name),
    'Ba sees Hai (hall)': await seesName(ba.page, hai.name),
  };
  console.log(JSON.stringify(view));
  await evidence(mot.page, 'TC-073', 'mot-court');
  await evidence(hai.page, 'TC-073', 'hai-hall');
  await evidence(ba.page, 'TC-073', 'ba-court');
  expect(view).toEqual({
    'Một sees Ba (court)': true,
    'Một sees Hai (hall)': false,
    'Hai sees Một (court)': false,
    'Hai sees Ba (court)': false,
    'Ba sees Một (court)': true,
    'Ba sees Hai (hall)': false,
  });
  // QA run 2026-12-01-0429, screenshots TC-073-mot-court, -hai-hall, -ba-court
  judged('TC-073', {
    "Hai's hall shows only Hai's own chibi": true,
    "Một's courtyard shows Một and Ba, no chibi of Hai": true,
  });
});
