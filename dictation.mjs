import path from 'node:path';
import {access} from 'node:fs/promises';
import {ClientError} from './codex.mjs';

const rate=16000,limit=120*rate*2;
const directory=path.join(import.meta.dirname,'voice');
let engine,occupied=false,releaseTimer;

async function recognize(samples){
  if(!engine){
    const model=path.join(directory,'model.int8.onnx');
    const tokens=path.join(directory,'tokens.txt');
    await Promise.all([access(model),access(tokens)]).catch(()=>{
      throw new ClientError('请按 README 将 SenseVoice 模型和词表放到 voice 目录。',503);
    });
    const {default:sherpa}=await import('sherpa-onnx-node').catch(()=>{
      throw new ClientError('请在项目目录运行 npm ci 安装听写依赖。',503);
    });
    engine=await sherpa.OfflineRecognizer.createAsync({
      featConfig:{sampleRate:rate,featureDim:80},
      modelConfig:{
        senseVoice:{model,language:'auto',useInverseTextNormalization:1},
        tokens,numThreads:3,provider:'cpu',debug:0
      },decodingMethod:'greedy_search'
    });
  }
  const stream=engine.createStream();
  stream.acceptWaveform({sampleRate:rate,samples});
  const result=await engine.decodeAsync(stream);
  return result.text.replace(/<\|[^|]*\|>/g,'').trim();
}

// Cut long recordings near a quiet point to avoid splitting a word.
function boundary(samples,start){
  if(samples.length-start<=rate*28)return samples.length;
  let best=Infinity,cut=start+rate*24;
  for(let i=start+rate*19;i<=start+rate*26;i+=320){
    let power=0;
    for(let j=i-1440;j<i+1440;j+=2)power+=samples[j]*samples[j];
    if(power<=best){best=power;cut=i}
  }
  return cut;
}
export async function transcribe(req){
  if(occupied)throw new ClientError('正在处理其他听写，请稍后重试。',429);
  if(Number(req.headers['content-length'])>limit)throw new ClientError('录音最长 2 分钟。',413);
  occupied=true;clearTimeout(releaseTimer);
  try{
    let length=0;const blocks=[];
    for await(const b of req){
      length+=b.length;
      if(length>limit)throw new ClientError('录音最长 2 分钟。',413);
      blocks.push(b);
    }
    if(length<8000||length%2)throw new ClientError('录音太短或格式不正确。');
    const raw=Buffer.concat(blocks),samples=new Float32Array(length/2);
    for(let i=0;i<samples.length;i++)samples[i]=raw.readInt16LE(i*2)/32768;
    const parts=[];
    for(let start=0;start<samples.length;){
      const end=boundary(samples,start),chunk=samples.subarray(start,end);
      if(chunk.some(x=>Math.abs(x)>.004))parts.push(await recognize(chunk));
      start=end;
    }
    const text=parts.filter(Boolean).join('').trim();
    if(!text)throw new ClientError('没有听清，请靠近麦克风再试。');
    return {text};
  }finally{
    occupied=false;releaseTimer=setTimeout(()=>{engine=null},300000);releaseTimer.unref();
  }
}
