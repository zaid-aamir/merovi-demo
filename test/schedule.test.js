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

test("pickTimeZone uses the zone in the address", () => {
  const zone = schedule.pickTimeZone("?end=2027-01-09T18:00&tz=Asia/Dubai", "Europe/London");
  assert.deepEqual(zone, { timeZone: "Asia/Dubai", source: "address", asked: "Asia/Dubai" });
  assert.equal(schedule.describeZone(zone), "Times are in Asia/Dubai.");
});

test("pickTimeZone uses the viewer's zone when none is given", () => {
  for (const search of ["", "?tz=", "?tz=%20", "?end=2027-01-09T18:00"]) {
    const zone = schedule.pickTimeZone(search, "Europe/London");
    assert.equal(zone.timeZone, "Europe/London", search);
    assert.equal(zone.source, "viewer", search);
    assert.equal(schedule.describeZone(zone), "Times are in your own time zone (Europe/London).");
  }
});

test("pickTimeZone falls back to the viewer's zone and says so when the zone is invalid", () => {
  const zone = schedule.pickTimeZone("?tz=Mars/Base", "Europe/London");
  assert.deepEqual(zone, { timeZone: "Europe/London", source: "invalid", asked: "Mars/Base" });
  assert.match(schedule.describeZone(zone), /"Mars\/Base" is not a known time zone/);
  assert.match(schedule.describeZone(zone), /your own time zone \(Europe\/London\)/);
});

test("pickTimeZone keeps a plus sign in a zone name", () => {
  assert.equal(schedule.pickTimeZone("?tz=Etc/GMT+4", "UTC").timeZone, "Etc/GMT+4");
  assert.equal(schedule.pickTimeZone("?tz=Etc/GMT%2B4", "UTC").timeZone, "Etc/GMT+4");
});

test("minutesInZone gives the time of day in the zone", () => {
  const now = new Date("2026-01-15T06:59:59Z");
  assert.equal(schedule.minutesInZone(now, "UTC"), 6 * 60 + 59);
  assert.equal(schedule.minutesInZone(now, "Asia/Dubai"), 10 * 60 + 59); // UTC+4
  assert.equal(schedule.minutesInZone(now, "Asia/Kolkata"), 12 * 60 + 29); // UTC+5:30
});

test("minutesInZone counts midnight as 0", () => {
  assert.equal(schedule.minutesInZone(new Date("2026-01-14T19:59:00Z"), "Asia/Dubai"), 1439);
  assert.equal(schedule.minutesInZone(new Date("2026-01-14T20:00:00Z"), "Asia/Dubai"), 0);
});

test("minutesInZone follows daylight saving time", () => {
  assert.equal(schedule.minutesInZone(new Date("2026-01-15T13:00:00Z"), "America/New_York"), 8 * 60);
  assert.equal(schedule.minutesInZone(new Date("2026-07-15T13:00:00Z"), "America/New_York"), 9 * 60);
});
