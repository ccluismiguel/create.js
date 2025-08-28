import { Strategy, OHLCBar, IndicatorParameter } from '../../shared/types';
import { executeBacktest, parseCSV } from '../backtester/engine';

// --- Helper Functions ---
function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// --- Parameter-specific GA Functions ---

/**
 * Creates a new strategy instance by applying a set of parameters to a template.
 */
function applyParameters(template: Strategy, paramSet: Map<string, number>): Strategy {
  const newStrategy: Strategy = JSON.parse(JSON.stringify(template)); // Deep copy
  newStrategy.id = `optimized_${template.id}_${Math.random()}`;

  for (const indicator of newStrategy.indicators) {
    const periodParam = indicator.parameters.find(p => p.name === 'period');
    if (periodParam) {
      const paramKey = `${indicator.id}_period`;
      if (paramSet.has(paramKey)) {
        periodParam.value = paramSet.get(paramKey)!;
      }
    }
  }
  newStrategy.name = `Optimized ${template.name} (${Array.from(paramSet.values()).join(', ')})`;
  return newStrategy;
}

/**
 * Creates a random set of parameters for a given strategy template.
 */
function createRandomParameterSet(template: Strategy): Map<string, number> {
  const paramSet = new Map<string, number>();
  for (const indicator of template.indicators) {
    // This is a simplified assumption that we are only optimizing 'period'
    paramSet.set(`${indicator.id}_period`, getRandomInt(5, 100));
  }
  return paramSet;
}

// --- Main Optimizer Runner ---

export async function runOptimization(
  strategyTemplate: Strategy,
  generations: number,
  populationSize: number
): Promise<Strategy> {
  console.log(`--- Starting Parameter Optimization for ${strategyTemplate.name} ---`);

  const bars = parseCSV('database/EURUSD_H1.csv');

  // Create initial population of parameter sets
  let population = Array.from({ length: populationSize }, () => createRandomParameterSet(strategyTemplate));

  for (let gen = 0; gen < generations; gen++) {
    const fitnessScores = population.map(paramSet => {
      const strategyInstance = applyParameters(strategyTemplate, paramSet);
      return executeBacktest(strategyInstance, bars).netProfit;
    });

    const populationWithFitness = population.map((paramSet, i) => ({
      params: paramSet,
      fitness: fitnessScores[i],
    })).sort((a, b) => b.fitness - a.fitness);

    console.log(`Optimization Gen ${gen}: Best Fitness = ${populationWithFitness[0].fitness}`);

    const newPopulation: Map<string, number>[] = [];

    // Elitism
    const eliteSize = Math.floor(0.1 * populationSize);
    for(let i = 0; i < eliteSize; i++) {
        newPopulation.push(populationWithFitness[i].params);
    }

    // Crossover and Mutation
    while (newPopulation.length < populationSize) {
      // For parameter optimization, a simpler selection might be fine
      const parent1 = getRandomElement(populationWithFitness).params;
      const parent2 = getRandomElement(populationWithFitness).params;

      // Crossover: Average the parameters
      const childParams = new Map<string, number>();
      for (const key of parent1.keys()) {
        const avg = Math.round((parent1.get(key)! + parent2.get(key)!) / 2);
        childParams.set(key, avg);
      }

      // Mutation: Slightly alter one parameter
      if (Math.random() < 0.1) { // 10% mutation rate
        const keyToMutate = getRandomElement(Array.from(childParams.keys()));
        const mutatedValue = childParams.get(keyToMutate)! + getRandomInt(-5, 5);
        childParams.set(keyToMutate, Math.max(2, mutatedValue));
      }

      newPopulation.push(childParams);
    }
    population = newPopulation;
  }

  // Return the best strategy found
  const finalFitnessScores = population.map(paramSet => {
    const strategyInstance = applyParameters(strategyTemplate, paramSet);
    return executeBacktest(strategyInstance, bars).netProfit;
  });
  const finalPopulationWithFitness = population.map((paramSet, i) => ({
    params: paramSet,
    fitness: finalFitnessScores[i],
  })).sort((a, b) => b.fitness - a.fitness);

  const bestParams = finalPopulationWithFitness[0].params;
  const bestStrategy = applyParameters(strategyTemplate, bestParams);

  console.log(`--- Optimization Finished. Best Parameters found: ${JSON.stringify(Array.from(bestParams.entries()))} ---`);
  return bestStrategy;
}
