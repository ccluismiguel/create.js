import { Strategy, Indicator, Rule, OHLCBar } from '../../shared/types';
import { executeBacktest, parseCSV } from '../backtester/engine';

// --- Gene Pool ---
const AVAILABLE_INDICATORS: Indicator['name'][] = ['SMA'];
const AVAILABLE_OPERATORS: Rule['op'][] = ['>', '<'];

// --- Helper Functions ---
function getRandomInt(min: number, max: number): number {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// --- GA Core Functions ---

export function createRandomStrategy(): Strategy {
  const shortPeriod = getRandomInt(5, 20);
  const longPeriod = getRandomInt(25, 60);

  const smaFast: Indicator = {
    id: 'sma_fast',
    name: 'SMA',
    parameters: [{ name: 'period', value: shortPeriod }],
  };

  const smaLong: Indicator = {
    id: 'sma_long',
    name: 'SMA',
    parameters: [{ name: 'period', value: longPeriod }],
  };

  const entryOp = getRandomElement(AVAILABLE_OPERATORS);
  const exitOp = entryOp === '>' ? '<' : '>';

  const entryRule: Rule = {
    left: 'indicator.sma_fast',
    op: entryOp,
    right: 'indicator.sma_long',
  };

  const exitRule: Rule = {
    left: 'indicator.sma_fast',
    op: exitOp,
    right: 'indicator.sma_long',
  };

  return {
    id: `strategy_${Date.now()}_${Math.random()}`,
    name: `Random SMA Crossover (${shortPeriod}, ${longPeriod})`,
    indicators: [smaFast, smaLong],
    entryRules: [entryRule],
    exitRules: [exitRule],
  };
}

export function createInitialPopulation(size: number): Strategy[] {
  const population: Strategy[] = [];
  for (let i = 0; i < size; i++) {
    population.push(createRandomStrategy());
  }
  return population;
}

// --- Fitness, Selection, Crossover, Mutation ---

function calculateFitness(strategy: Strategy, bars: OHLCBar[]): number {
  const result = executeBacktest(strategy, bars);
  return result.netProfit;
}

function tournamentSelection(population: { strategy: Strategy, fitness: number }[], tournamentSize: number): Strategy {
  let best: { strategy: Strategy, fitness: number } | null = null;
  for (let i = 0; i < tournamentSize; i++) {
    const randomIndividual = getRandomElement(population);
    if (best === null || randomIndividual.fitness > best.fitness) {
      best = randomIndividual;
    }
  }
  return best!.strategy;
}

function crossover(parent1: Strategy, parent2: Strategy): Strategy {
  const child: Strategy = {
    id: `crossover_${parent1.id}_${parent2.id}`,
    name: `Crossover of ${parent1.name} and ${parent2.name}`,
    indicators: JSON.parse(JSON.stringify(parent1.indicators)),
    entryRules: JSON.parse(JSON.stringify(parent2.entryRules)),
    exitRules: JSON.parse(JSON.stringify(parent2.exitRules)),
  };
  return child;
}

function mutate(strategy: Strategy, mutationRate: number): Strategy {
  if (Math.random() < mutationRate) {
    const indicatorToMutate = getRandomElement(strategy.indicators);
    const paramToMutate = getRandomElement(indicatorToMutate.parameters);
    paramToMutate.value = Math.max(2, (paramToMutate.value as number) + getRandomInt(-3, 3));
    strategy.name += " (mutated)";
  }
  return strategy;
}

// --- Main GA Runner ---
export async function runGA(generations: number, populationSize: number): Promise<Strategy> {
  console.log('Starting Genetic Algorithm...');

  const bars = parseCSV('database/EURUSD_H1.csv');
  let population = createInitialPopulation(populationSize);

  for (let gen = 0; gen < generations; gen++) {
    const populationWithFitness = population.map(strategy => ({
      strategy,
      fitness: calculateFitness(strategy, bars),
    })).sort((a, b) => b.fitness - a.fitness);

    console.log(`Generation ${gen}: Best Fitness (Net Profit) = ${populationWithFitness[0].fitness}`);

    const newPopulation: Strategy[] = [];

    const eliteSize = Math.floor(0.1 * populationSize);
    for(let i = 0; i < eliteSize; i++) {
        newPopulation.push(populationWithFitness[i].strategy);
    }

    while (newPopulation.length < populationSize) {
      const parent1 = tournamentSelection(populationWithFitness, 5);
      const parent2 = tournamentSelection(populationWithFitness, 5);
      let child = crossover(parent1, parent2);
      child = mutate(child, 0.1);
      newPopulation.push(child);
    }
    population = newPopulation;
  }

  const finalPopulationWithFitness = population.map(strategy => ({
    strategy,
    fitness: calculateFitness(strategy, bars),
  })).sort((a, b) => b.fitness - a.fitness);

  const bestStrategy = finalPopulationWithFitness[0];
  console.log('Genetic Algorithm finished.');
  console.log(`Best strategy found with Net Profit: ${bestStrategy.fitness}`);
  return bestStrategy.strategy;
}
