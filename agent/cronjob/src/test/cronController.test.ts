import { describe, expect, test } from '@jest/globals';
import { interval2Cron } from '../controller/taskController'

type TaskCase = { input: [string, string], output: string }

const taskCases: TaskCase[] = [
  { input: ['dialy', '10:00'], output: '0 0 10 * * *' },
  { input: ['dialy', '10:20'], output: '0 20 10 * * *' },
  { input: ['dialy', '11:15'], output: '0 15 11 * * *' },
  { input: ['w135', '20:20'], output: '0 20 20 * * 1,3,5' },
  { input: ['w12345', '9:25'], output: '0 25 9 * * 1,2,3,4,5' },
  { input: ['w12345', '16:05'], output: '0 5 16 * * 1,2,3,4,5' },
  { input: ['m116', '15:20'], output: '0 20 15 1,16 * *' },
]

describe('test `interval2Cron` function', () => {

  test.each(taskCases)('$input \tto be \t$output', ({ input, output }) => {
    expect(interval2Cron(...input)).toBe(output)
  })

  // for (const testCase of taskCases) {
  //   test(`${testCase.input.join(' ')} to be \`${testCase.output}\``, () => {
  //     expect(interval2Cron(...testCase.input)).toBe(testCase.output)
  //   })
  // }
})
