import assert from 'node:assert/strict';
import test from 'node:test';
import { searchCourses, getCourse } from './catalog.ts';
test('all public courses are visible',()=>assert.equal(searchCourses().length,6));
test('filters combine with inclusive limits',()=>assert.deepEqual(searchCourses({track:'Development',level:'Beginner',maxPriceUsd:49,maxWeeks:4}).map(c=>c.id),['web-foundations','typescript']));
test('skill matching is case-insensitive',()=>assert.equal(searchCourses({skill:'  TYPESCRIPT  '}).length,2));
test('no results, zero budget and unknown details',()=>{assert.deepEqual(searchCourses({maxPriceUsd:0}),[]);assert.equal(getCourse('missing'),null);assert.equal(getCourse('workflow')?.priceUsd,45)});
