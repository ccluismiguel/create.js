import fs from 'fs';
import path from 'path';
import { Strategy, Indicator } from '../../shared/types';

function generateMQL5(strategy: Strategy, templatePath: string): string {
  const template = fs.readFileSync(templatePath, 'utf-8');
  let output = template;

  // --- Replace Simple Placeholders ---
  output = output.replace(/{{STRATEGY_NAME}}/g, strategy.name.replace(/\s+/g, '_'));

  // --- Generate Code from Strategy Object ---
  const inputParams = generateInputParameters(strategy.indicators);
  const indicatorHandles = generateIndicatorHandles(strategy.indicators);
  const indicatorInit = generateIndicatorInitialization(strategy.indicators);
  const indicatorErrorCheck = generateIndicatorErrorCheck(strategy.indicators);
  const indicatorDeinit = generateIndicatorDeinitialization(strategy.indicators);
  const indicatorValueArrays = generateIndicatorValueArrays(strategy.indicators);
  const indicatorCopyBuffer = generateIndicatorCopyBuffer(strategy.indicators);
  const indicatorDataCheck = generateIndicatorDataCheck(strategy.indicators);
  const tickLogic = generateTickLogic(strategy);

  // --- Replace Logic Placeholders ---
  output = output.replace('//{{INPUT_PARAMETERS}}', inputParams);
  output = output.replace('//{{INDICATOR_HANDLES}}', indicatorHandles);
  output = output.replace('//{{INDICATOR_INITIALIZATION}}', indicatorInit);
  output = output.replace('//{{INDICATOR_ERROR_CHECK}}', indicatorErrorCheck);
  output = output.replace('//{{INDICATOR_DEINITIALIZATION}}', indicatorDeinit);
  output = output.replace('//{{INDICATOR_VALUE_ARRAYS}}', indicatorValueArrays);
  output = output.replace('//{{INDICATOR_COPY_BUFFER}}', indicatorCopyBuffer);
  output = output.replace('//{{INDICATOR_DATA_CHECK}}', indicatorDataCheck);
  output = output.replace('//{{TICK_LOGIC}}', tickLogic);
  output = output.replace('//{{CUSTOM_FUNCTIONS}}', ''); // No custom functions for now

  return output;
}

// --- Helper Functions for Code Generation ---

function generateInputParameters(indicators: Indicator[]): string {
  return indicators.map(ind => `input int Inp_${ind.id}_Period = ${ind.parameters.find(p => p.name === 'period')?.value || 20};`).join('\n');
}

function generateIndicatorHandles(indicators: Indicator[]): string {
  return indicators.map(ind => `int ${ind.id}_handle;`).join('\n');
}

function generateIndicatorInitialization(indicators: Indicator[]): string {
  return indicators.map(ind => `${ind.id}_handle = iMA(_Symbol, _Period, Inp_${ind.id}_Period, 0, MODE_SMA, PRICE_CLOSE);`).join('\n   ');
}

function generateIndicatorErrorCheck(indicators: Indicator[]): string {
  return indicators.map(ind => `if(${ind.id}_handle == INVALID_HANDLE) { Print("Error creating ${ind.id} indicator"); return(INIT_FAILED); }`).join('\n   ');
}

function generateIndicatorDeinitialization(indicators: Indicator[]): string {
  return indicators.map(ind => `IndicatorRelease(${ind.id}_handle);`).join('\n   ');
}

function generateIndicatorValueArrays(indicators: Indicator[]): string {
  return indicators.map(ind => `double ${ind.id}_buffer[];`).join('\n');
}

function generateIndicatorCopyBuffer(indicators: Indicator[]): string {
  return indicators.map(ind => `CopyBuffer(${ind.id}_handle, 0, 0, 3, ${ind.id}_buffer);`).join('\n');
}

function generateIndicatorDataCheck(indicators: Indicator[]): string {
  return indicators.map(ind => `if(ArraySize(${ind.id}_buffer) < 3) return;`).join('\n   ');
}

function generateTickLogic(strategy: Strategy): string {
  const entryCondition = strategy.entryRules.map(rule => `${rule.left.split('.')[1]}_buffer[1] ${rule.op} ${rule.right.split('.')[1]}_buffer[1]`).join(' && ');
  const exitCondition = strategy.exitRules.map(rule => `${rule.left.split('.')[1]}_buffer[1] ${rule.op} ${rule.right.split('.')[1]}_buffer[1]`).join(' && ');

  // This is a simplified logic for one trade at a time
  return `
   bool entrySignal = ${entryCondition};
   bool exitSignal = ${exitCondition};

   if(PositionsTotal() == 0 && entrySignal)
   {
      // Open a new position (simplified)
      MqlTradeRequest request={0};
      MqlTradeResult result={0};
      request.action = TRADE_ACTION_DEAL;
      request.symbol = _Symbol;
      request.volume = 0.1;
      request.type = ORDER_TYPE_BUY;
      request.price = SymbolInfoDouble(_Symbol, SYMBOL_ASK);
      request.sl = 0;
      request.tp = 0;
      request.magic = 12345;
      OrderSend(request, result);
   }

   if(PositionsTotal() > 0 && exitSignal)
   {
      // Close existing position (simplified)
      // In a real EA, you would loop through positions
      long position_ticket = PositionGetTicket(0);
      if(position_ticket > 0)
      {
         MqlTradeRequest request={0};
         MqlTradeResult result={0};
         request.action = TRADE_ACTION_DEAL;
         request.position = position_ticket;
         request.symbol = _Symbol;
         request.volume = PositionGetDouble(POSITION_VOLUME);
         request.type = ORDER_TYPE_SELL;
         request.price = SymbolInfoDouble(_Symbol, SYMBOL_BID);
         request.magic = 12345;
         OrderSend(request, result);
      }
   }
  `;
}


export default generateMQL5;
