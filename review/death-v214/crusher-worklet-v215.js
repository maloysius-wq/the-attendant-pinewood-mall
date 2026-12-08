import {CrusherV215} from './crusher-v215.mjs';
class PinewoodDeathCrusher extends AudioWorkletProcessor {
 static get parameterDescriptors(){return [{name:'severity',defaultValue:0,minValue:0,maxValue:1,automationRate:'k-rate'}];}
 constructor(){super();this.dsp=new CrusherV215();}
 process(inputs,outputs,parameters){this.dsp.process(inputs[0]||[],outputs[0],parameters.severity[0],sampleRate);return true;}
}
registerProcessor('pinewood-death-crusher-v215',PinewoodDeathCrusher);
