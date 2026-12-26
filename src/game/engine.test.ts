import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluatePayline,
  evaluateSpin,
  getFreeSpinsForClovers,
  computeLevelProgress,
} from './engine';
import type { SymbolId } from './constants';

function makeGrid(rows: SymbolId[][]): SymbolId[][] {
  return rows;
}

test('awards matching fruits left-to-right on middle line', () => {
  const grid = makeGrid([
    ['banana', 'cherry', 'orange', 'soda', 'pizza'],
    ['strawberry', 'strawberry', 'strawberry', 'orange', 'banana'],
    ['cherry', 'orange', 'banana', 'burger', 'fries'],
  ]);
  const res = evaluatePayline(grid, 0, 100);
  assert.ok(res);
  assert.equal(res.symbol, 'strawberry');
  assert.equal(res.count, 3);
  assert.equal(res.multiplier, 20);
  assert.equal(res.payout, 2000);
});

test('wild dice substitutes for regular symbols but never clover/chest/fun', () => {
  const gridWithRegular = makeGrid([
    ['banana', 'cherry', 'orange', 'soda', 'pizza'],
    ['dice', 'pizza', 'pizza', 'banana', 'fries'],
    ['cherry', 'orange', 'banana', 'burger', 'fries'],
  ]);
  const win = evaluatePayline(gridWithRegular, 0, 50);
  assert.ok(win);
  assert.equal(win.symbol, 'pizza');
  assert.equal(win.count, 3);
  assert.equal(win.payout, 2500);

  const gridWithSpecial = makeGrid([
    ['banana', 'cherry', 'orange', 'soda', 'pizza'],
    ['dice', 'clover', 'clover', 'clover', 'clover'],
    ['cherry', 'orange', 'banana', 'burger', 'fries'],
  ]);
  const noSpecialWild = evaluatePayline(gridWithSpecial, 0, 50);
  assert.equal(noSpecialWild, null);
});

test('pure wild dice 3+ pays wild multiplier when higher', () => {
  const grid = makeGrid([
    ['banana', 'cherry', 'orange', 'soda', 'pizza'],
    ['dice', 'dice', 'dice', 'banana', 'fries'],
    ['cherry', 'orange', 'banana', 'burger', 'fries'],
  ]);
  const win = evaluatePayline(grid, 0, 100);
  assert.ok(win);
  assert.equal(win.symbol, 'dice');
  assert.equal(win.count, 3);
  assert.equal(win.payout, 10000);
});

test('clover scatter awards 5 / 10 / 20 free spins', () => {
  assert.equal(getFreeSpinsForClovers(2), 0);
  assert.equal(getFreeSpinsForClovers(3), 5);
  assert.equal(getFreeSpinsForClovers(4), 10);
  assert.equal(getFreeSpinsForClovers(5), 20);
});

test('chest scatter triggers interactive bonus when 3 or more appear', () => {
  const grid = makeGrid([
    ['chest', 'banana', 'orange', 'soda', 'pizza'],
    ['cherry', 'chest', 'banana', 'orange', 'fries'],
    ['burger', 'soda', 'chest', 'cherry', 'banana'],
  ]);
  const res = evaluateSpin({
    grid,
    linesPlayed: 9,
    energyPerLine: 100,
    jackpotPool: 5000000,
  });
  assert.equal(res.chestCount, 3);
  assert.equal(res.bonusTriggered, true);
  assert.equal(res.totalEnergy, 900);
});

test('5 FUN symbols in a row triggers mega pool celebration bonus', () => {
  const grid = makeGrid([
    ['fun', 'fun', 'fun', 'fun', 'fun'],
    ['banana', 'cherry', 'orange', 'soda', 'pizza'],
    ['cherry', 'orange', 'banana', 'burger', 'fries'],
  ]);
  const res = evaluateSpin({
    grid,
    linesPlayed: 9,
    energyPerLine: 100,
    jackpotPool: 10000000,
  });
  assert.equal(res.funJackpotTriggered, true);
  assert.ok(res.funJackpotBonus >= 5000);
  assert.ok(res.totalWin > res.lineWinTotal);
});

test('free spins cost zero virtual energy', () => {
  const grid = makeGrid([
    ['banana', 'cherry', 'orange', 'soda', 'pizza'],
    ['cherry', 'orange', 'banana', 'burger', 'fries'],
    ['burger', 'soda', 'pizza', 'cherry', 'banana'],
  ]);
  const res = evaluateSpin({
    grid,
    linesPlayed: 9,
    energyPerLine: 600,
    jackpotPool: 1000000,
    isFreeSpin: true,
  });
  assert.equal(res.totalEnergy, 0);
});

test('level progression advances cleanly across thresholds', () => {
  const lvl1 = computeLevelProgress(50);
  assert.equal(lvl1.level, 1);
  assert.equal(lvl1.xpInLevel, 50);

  const lvl2 = computeLevelProgress(250);
  assert.equal(lvl2.level, 2);
  assert.equal(lvl2.xpInLevel, 50);
});
