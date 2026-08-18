const algorithmEl=document.getElementById('algorithm');
const sizeEl=document.getElementById('size');
const sizeValue=document.getElementById('sizeValue');
const barsEl=document.getElementById('bars');
const statusEl=document.getElementById('status');
const operationEl=document.getElementById('operationCount');
const complexityEl=document.getElementById('complexity');
const targetWrap=document.getElementById('targetWrap');
const targetEl=document.getElementById('target');
const randomTarget=document.getElementById('randomTarget');
const titleEl=document.getElementById('algoTitle');
const descEl=document.getElementById('algoDescription');
const algoComplexity=document.getElementById('algoComplexity');
const spaceComplexity=document.getElementById('spaceComplexity');

let data=[], original=[], running=false, operations=0;

const info={
 bubble:["Bubble Sort","Repeatedly compares adjacent values and swaps them when they are in the wrong order.","Best: O(n) • Average: O(n²) • Worst: O(n²)","O(1)"],
 selection:["Selection Sort","Finds the smallest remaining value and places it at the correct position.","Best: O(n²) • Average: O(n²) • Worst: O(n²)","O(1)"],
 insertion:["Insertion Sort","Builds a sorted portion by inserting each new value into its correct position.","Best: O(n) • Average: O(n²) • Worst: O(n²)","O(1)"],
 merge:["Merge Sort","Recursively divides the array and merges sorted halves into one ordered sequence.","Best: O(n log n) • Average: O(n log n) • Worst: O(n log n)","O(n)"],
 linear:["Linear Search","Checks values from left to right until the target is found or the array ends.","Best: O(1) • Average: O(n) • Worst: O(n)","O(1)"],
 binary:["Binary Search","Searches a sorted array by repeatedly eliminating half of the remaining search space.","Best: O(1) • Average: O(log n) • Worst: O(log n)","O(1)"]
};

function generate(){
  const n=+sizeEl.value;
  data=Array.from({length:n},()=>Math.floor(Math.random()*90)+10);
  original=[...data]; operations=0; operationEl.textContent="0"; render(); setStatus("Ready. Choose an algorithm and run it.");
}
function render(active=[],found=[]){
  barsEl.innerHTML="";
  const max=Math.max(...data,100);
  data.forEach((v,i)=>{
    const wrap=document.createElement("div");wrap.className="bar-wrap";
    const bar=document.createElement("div");bar.className="bar";
    bar.style.height=`${Math.max(5,(v/max)*100)}%`;
    if(active.includes(i))bar.classList.add("active");
    if(found.includes(i))bar.classList.add("found");
    bar.title=`Index ${i}: ${v}`;
    wrap.appendChild(bar);barsEl.appendChild(wrap);
  });
}
function setStatus(s){statusEl.textContent=s}
function sleep(ms=220){return new Promise(r=>setTimeout(r,ms))}
function swap(i,j){[data[i],data[j]]=[data[j],data[i]]}
function op(){operations++;operationEl.textContent=operations}

async function bubble(){
  for(let i=0;i<data.length;i++)for(let j=0;j<data.length-i-1;j++){
    op();render([j,j+1]);await sleep();
    if(data[j]>data[j+1]){swap(j,j+1);op();render([j,j+1]);await sleep()}
  }
}
async function selection(){
  for(let i=0;i<data.length;i++){
    let min=i;
    for(let j=i+1;j<data.length;j++){op();render([min,j]);await sleep();if(data[j]<data[min])min=j}
    if(min!==i){swap(i,min);op();render([i,min]);await sleep()}
  }
}
async function insertion(){
  for(let i=1;i<data.length;i++){
    let j=i;
    while(j>0){op();render([j-1,j]);await sleep();if(data[j-1]<=data[j])break;swap(j-1,j);j--;render([j,j+1]);await sleep()}
  }
}
async function mergeSort(){
  async function merge(l,m,r){
    const left=data.slice(l,m+1),right=data.slice(m+1,r+1);let i=0,j=0,k=l;
    while(i<left.length&&j<right.length){op();render([k]);await sleep();data[k++]=left[i]<=right[j]?left[i++]:right[j++]}
    while(i<left.length){op();data[k++]=left[i++];render([k-1]);await sleep()}
    while(j<right.length){op();data[k++]=right[j++];render([k-1]);await sleep()}
  }
  async function sort(l,r){if(l>=r)return;const m=Math.floor((l+r)/2);await sort(l,m);await sort(m+1,r);await merge(l,m,r)}
  await sort(0,data.length-1)
}
async function linear(){
  const t=+targetEl.value;
  for(let i=0;i<data.length;i++){op();render([i]);setStatus(`Checking index ${i} (value ${data[i]})...`);await sleep(300);if(data[i]===t){render([], [i]);setStatus(`Found ${t} at index ${i}.`);return}}
  setStatus(`${t} was not found.`)
}
async function binary(){
  data.sort((a,b)=>a-b);render();await sleep(250);
  const t=+targetEl.value;let l=0,r=data.length-1;
  while(l<=r){const m=Math.floor((l+r)/2);op();render([m]);setStatus(`Checking middle index ${m} (value ${data[m]})...`);await sleep(400);
    if(data[m]===t){render([],[m]);setStatus(`Found ${t} at index ${m}.`);return}
    if(data[m]<t)l=m+1;else r=m-1;
  }
  setStatus(`${t} was not found.`)
}
async function run(){
  if(running)return;running=true;operations=0;operationEl.textContent="0";
  const type=algorithmEl.value;setStatus("Running...");
  try{if(type==="bubble")await bubble();else if(type==="selection")await selection();else if(type==="insertion")await insertion();else if(type==="merge")await mergeSort();else if(type==="linear")await linear();else await binary();
    if(["bubble","selection","insertion","merge"].includes(type)){render();setStatus("Completed successfully.");}
  }finally{running=false}
}
function updateInfo(){
  const type=algorithmEl.value, x=info[type];
  titleEl.textContent=x[0];descEl.textContent=x[1];algoComplexity.textContent=x[2];spaceComplexity.textContent=x[3];
  complexityEl.textContent=x[2].split("•").pop().trim().replace("Worst: ","");
  const search=type==="linear"||type==="binary";
  targetWrap.classList.toggle("hidden",!search);randomTarget.classList.toggle("hidden",!search);
  if(type==="binary"&&!running)setStatus("Binary Search sorts the array automatically before searching.");
}
algorithmEl.addEventListener("change",updateInfo);
sizeEl.addEventListener("input",()=>{sizeValue.textContent=sizeEl.value;if(!running)generate()});
document.getElementById("generate").addEventListener("click",generate);
document.getElementById("run").addEventListener("click",run);
document.getElementById("reset").addEventListener("click",()=>{if(!running){data=[...original];operations=0;operationEl.textContent="0";render();setStatus("Reset to the original array.")}});
randomTarget.addEventListener("click",()=>{if(data.length){targetEl.value=data[Math.floor(Math.random()*data.length)]}});
generate();updateInfo();
