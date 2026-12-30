"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const schedule = require("../js/schedule.js");

test("the built-in list is valid", () => {
  assert.equal(schedule.findProblem(schedule.EVENTS), null);
});

test("parseTime reads 24-hour times", () => {
  assert.equal(schedule.parseTime("00:00"), 0);
  assert.equal(schedule.parseTime("09:30"), 570);
  assert.equal(schedule.parseTime("23:59"), 1439);
});

test("parseTime rejects anything else", () => {
  for (const text of ["", "9:30", "24:00", "12:60", "12:30 ", "noon", undefined]) {
    assert.equal(schedule.parseTime(text), null, String(text));
  }
});

test("findProblem accepts events that touch and events with a gap", () => {
  const events = [
    { title: "A", start: "00:00", end: "10:00" },
    { title: "B", start: "10:00", end: "11:00" },
    { title: "C", start: "12:00", end: "23:59" },
  ];
  assert.equal(schedule.findProblem(events), null);
});

test("findProblem explains each kind of mistake", () => {
  const good = { title: "A", start: "09:00", end: "10:00" };
  assert.match(schedule.findProblem([]), /empty/);
  assert.match(schedule.findProblem([good, { start: "10:00", end: "11:00" }]), /Event 2 has no title/);
  assert.match(schedule.findProblem([{ ...good, start: "9am" }]), /"A" needs a start and an end/);
  assert.match(schedule.findProblem([{ ...good, end: "09:00" }]), /"A" must end after it starts/);
  assert.match(schedule.findProblem([{ ...good, end: "08:00" }]), /"A" must end after it starts/);
  assert.match(
    schedule.findProblem([good, { title: "B", start: "09:59", end: "11:00" }]),
    /"B" starts before the event above it has ended/
  );
});
