import { solveCustomOrBankQuestion } from '../frontend/src/utils/customProblemSolver.js'

console.log('════════════════════════════════════════════════')
console.log('Testing Custom Problem Solver & Parser')
console.log('════════════════════════════════════════════════')

const t1 = solveCustomOrBankQuestion('Starts with "a" and ends with "b"', 'dfa')
console.log('Test 1 (Bank Match):', t1.status, 'Title:', t1.problem?.title)

const t2 = solveCustomOrBankQuestion('Construct a DFA that accepts strings starting with 01', 'dfa')
console.log('Test 2 (Custom Prefix):', t2.status, 'Title:', t2.problem?.title, 'States:', t2.problem?.solution?.states)

const t3 = solveCustomOrBankQuestion('Construct a DFA that accepts strings ending with bba', 'dfa')
console.log('Test 3 (Custom Suffix):', t3.status, 'Title:', t3.problem?.title, 'Final:', t3.problem?.solution?.finalStates)

const t4 = solveCustomOrBankQuestion('DFA accepting strings containing substring 101', 'dfa')
console.log('Test 4 (Custom Substring):', t4.status, 'Title:', t4.problem?.title, 'Final:', t4.problem?.solution?.finalStates)

const t5 = solveCustomOrBankQuestion('DFA with an odd number of 0s', 'dfa')
console.log('Test 5 (Custom Parity):', t5.status, 'Title:', t5.problem?.title, 'Final:', t5.problem?.solution?.finalStates)

const t6 = solveCustomOrBankQuestion('DFA where length is divisible by 4', 'dfa')
console.log('Test 6 (Custom Divisible):', t6.status, 'Title:', t6.problem?.title, 'States:', t6.problem?.solution?.states)

const t7 = solveCustomOrBankQuestion('Solve the halting problem for a quantum turing machine', 'dfa')
console.log('Test 7 (Unsupported):', t7.status, 'Reason:', t7.reason)

console.log('════════════════════════════════════════════════')
