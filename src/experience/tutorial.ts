import { useSyncExternalStore } from 'react';
import { readLocal, writeLocal } from './progress';

export type Lesson = 'intro'|'walk'|'talk'|'choice'|'fictional'|'seals'|'map'|'orders'|'field'|'ending';
const storage='mv:guide:1';
const initial=readLocal(storage);
const completed=new Set<Lesson>(Array.isArray(initial)?initial:[]);
const listeners=new Set<()=>void>();
function subscribe(notify:()=>void) {
    listeners.add(notify);
    return ()=>{listeners.delete(notify);};
}
function publish() {
    writeLocal(storage,[...completed]);
    listeners.forEach(notify=>notify());
}
export function finishLesson(topic:Lesson) {
    if(completed.has(topic))return;
    if(topic==='choice')completed.add('fictional');
    completed.add(topic);
    publish();
}
export function replayGuide() {
    completed.clear();
    completed.add('intro');
    publish();
}
export function useLesson(topic:Lesson) {
    return useSyncExternalStore(subscribe,()=>!completed.has(topic));
}
