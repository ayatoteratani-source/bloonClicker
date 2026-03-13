/**
 * Author(s): Ayato Teratani, Enzo Tem
 * Date Created: 2026-02-14
 * Last Modified: 2026-02-19
 * Description: JS file to hold object arrays containing information regarding hero abilities and tower statistics.
 */
const heroes = [
  {
    name: "quincy",
    ability: "multiply",
    value: 5, // bpc multiplier
    cost: 200,
    owned: false,
  },
  {
    name: "benjamin",
    ability: "multiply",
    value: 10, // bpc multiplier
    cost: 5000,
    owned: false,
  },
  {
    name: "sauda",
    ability: "towers",
    value: 1, // value added per tower
    cost: 50000,
    owned: false,
  },
  {
    name: "adora",
    ability: "percent",
    value: 5, // percentage of bps
    cost: 150000,
    owned: false,
  },
];

const towers = [
  {
    name: "dart",
    type: "auto",
    value: 0.5,
    baseCost: 15,
    cost: 15,
    owned: 0,
  },
  {
    name: "cannon",
    type: "auto",
    value: 3,
    baseCost: 60,
    cost: 60,
    owned: 0,
  },
  {
    name: "sniper",
    type: "auto",
    value: 15,
    baseCost: 250,
    cost: 250,
    owned: 0,
  },
  {
    name: "ace",
    type: "auto",
    value: 80,
    baseCost: 1000,
    cost: 1000,
    owned: 0,
  },
  {
    name: "spike",
    type: "auto",
    value: 400,
    baseCost: 4000,
    cost: 4000,
    owned: 0,
  },
  {
    name: "farm",
    type: "auto",
    value: 2000,
    baseCost: 15000,
    cost: 15000,
    owned: 0,
  },
  {
    name: "wizard",
    type: "auto",
    value: 10000,
    baseCost: 60000,
    cost: 60000,
    owned: 0,
  },
  {
    name: "super",
    type: "auto",
    value: 100000,
    baseCost: 250000,
    cost: 250000,
    owned: 0,
  },
];
