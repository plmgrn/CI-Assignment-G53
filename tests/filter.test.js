import { describe, expect, it } from "vitest";
import filter from '../src/filter.js'

//test helpers for filter.js
const DEFAULT_PRED = (x) => {x === x}




//testing against documentation / blackboxing
describe('does as the documentation describes', () => {

    it('Iterates over elements of `array`, returning an array of all elements `predicate` returns truthy for.', () => {
        expect(filter([1,2,3,4], (value) => value % 2 === 0)).toEqual([2,4])
    })

    it('is invoked with three arguments: (value, index, array).', () => {
        const values = [1, 2, 3]
        const calls = []

        const result = filter(values, (value, index, array) => {
            calls.push([value, index, array])
            return index === 1
        })

        expect(result).toEqual([2])
        expect(calls).toEqual([
            [1, 0, values],
            [2, 1, values],
            [3, 2, values],
        ])
    })

    it('this method returns a new array', () => {
        const original_array = [6,7]

        //filter so that the output array is the same as the original
        const return_array = filter(original_array, (value) => value === value)

        //expect the values of the array to be same
        expect(return_array).toEqual(original_array)

        //expect the array objects to be different
        expect(return_array).not.toBe(original_array)
    })
})

describe('whitebox testing', () =>{

    //@bug this returns array in an array, when supposed to return empty array
    it('returns an empty array when input is an empty array', ()=> {
        expect(filter([],DEFAULT_PRED)).toEqual([])
    })


})

describe('positive testing', () =>{

    it('returns the correct array', () => {
        //TODO
    })

    it('handles predicate logic correctly', () =>{
        //TODO
    })

    //TODO more tests that just run the filter function normally

})

describe('handles equivalent inputs equally', () =>{
    it('functions the same on equivalent input arrays', () =>{
        const array1 = [1,2,3]
        const array2 = [1,2,3]
        expect(array1).toEqual(array2) //gate the testing behind equivalency

        const pred1 = (x) => {x === x-1}
        const result1 = filter(array1,pred1)
        const result2 = filter(array2,pred1)
        expect(result1).toEqual(result2)
    })
})

describe('negative testing', () =>{

    it('doesnt throw on empty list', () => {
        expect(() => filter([],DEFAULT_PRED)).not.toThrow()
    })

    it('throws on empty predicate', () => {
        expect(() => filter([1,2,3],)).toThrow('predicate is not a function')
    })
})

describe('mutation testing', () => {
    it('doesnt touch the original list with default predicate', () => {
        let original_list = [1,6,7,9]
        let input_list = original_list
        const output_list = filter(input_list,DEFAULT_PRED)
        expect(input_list).toEqual(original_list)
    })

    it('doesnt touch the original list with actual predicate', () => {
        let original_list = [1,6,7,9]
        let input_list = original_list
        const output_list = filter(input_list,(x) => x % 2 !== 0)
        expect(input_list).toEqual(original_list)
    })

    it('doesnt touch the original simple predicate', () => {
        let original_predicate = (x) => {x === x}
        let input_predicate = original_predicate
        let input_list = [1,6,7,9]
        const output_list = filter(input_list,input_predicate)
        expect(input_predicate).toEqual(original_predicate)
    })

    it('doesnt touch the original function predicate', () => {
        let original_predicate = (x) => {x % 2 !== 0}
        let input_predicate = original_predicate
        let input_list = [1,6,7,9]
        const output_list = filter(input_list,input_predicate)
        expect(input_predicate).toEqual(original_predicate)
    })
})

describe('filter', () => {
  describe('documentation', () => {
    it.todo('returns a new array with only the elements the predicate accepts')
    it.todo('returns elements in their original order')
    it.todo('does not mutate the input array')
    it.todo('returns an empty array when no element matches')
    it.todo('passes (value, index, array) to the predicate (verify)')
    it.todo('returns [] for null and undefined input (verify)')
    it.todo('reproduces the documentation example (filter users by active flag)')
  })

  describe('positive', () => {
    it.todo('returns every element when the predicate always returns true')
    it.todo('returns a copy (equal, but not the same reference) when all match')
    it.todo('returns a subset when only some elements match')
    it.todo('works with a predicate on a numeric property (price <= limit)')
    it.todo('works with a predicate on a string property (category === x)')
    it.todo('works with a combined predicate where all conditions must hold (assumption 2.3)')
  })

  describe('negative', () => {
    it.todo('returns [] when the predicate always returns false')
    it.todo('behaves as documented when predicate is not a function (verify: throws or fallback)')
    it.todo('returns [] or throws as documented for non-array input: string, number, object (verify)')
    it.todo('propagates an error thrown inside the predicate')
  })

  describe('equivalence classes', () => {
    it.todo('treats true, 1, "a", {} and [] as truthy predicate results')
    it.todo('treats false, 0, "", null, undefined and NaN as falsy predicate results')
    it.todo('behaves the same for arrays of numbers, strings and objects')
  })

  describe('boundary values', () => {
    it.todo('empty array returns []')
    it.todo('single element array, matching')
    it.todo('single element array, not matching')
    it.todo('first element only matches (index 0)')
    it.todo('last element only matches (index length - 1)')
    it.todo('price exactly on the limit is included when predicate is <=')
    it.todo('price one cent above the limit is excluded')
    it.todo('large array (1000 elements) keeps correct count and order')
    it.todo('sparse array behaviour (verify)')
    it.todo('array with repeated elements maintains correct filtering for duplicates')
    it.todo('array with all identical elements, all matching')
    it.todo('array with all identical elements, none matching')
  })

  describe('white box', () => {
    it.todo('null / undefined branch returns [] before the loop')
    it.todo('loop runs zero times for an empty array')
    it.todo('both the push branch and the skip branch are executed in one test')
    it.todo('index passed to predicate starts at 0 and increments by 1')
  })

  describe('isolation', () => {
    it.todo('predicate is a vi.fn() stub, no other library function involved')
    it.todo('predicate is called exactly array.length times')
    it.todo('predicate receives the original array as third argument')
  })

  describe('mutation guards', () => {
    it.todo('asserts exact result with toEqual, not only length')
    it.todo('asserts result is not the same reference as the input')
    it.todo('asserts predicate call count, so removed loop iterations are caught')
    it.todo('asserts order, so reversed output is caught')
    it.todo('uses a predicate with distinct true and false outcomes, so inverted logic is caught')
  })

  describe('shop scenario 2.1.1', () => {
    it.todo('filters makeProducts() by price range')
    it.todo('filters makeProducts() by category')
    it.todo('returns [] for a filter that matches nothing, enabling the "no products found" message')
  })
})

describe('property based (fast-check, optional)', () => {
  it.todo('filter: result length <= input length, and every element satisfies the predicate')
})
