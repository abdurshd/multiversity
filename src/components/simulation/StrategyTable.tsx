import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { campaignSimulationRegistry } from '../../simulation/registry';
import type { CampaignStats } from '../../simulation/campaignTypes';
import type { Chapter, StoryChoice } from '../../types';

interface Frame {
  index: number;
  stats: CampaignStats;
  choice?: StoryChoice;
  complete?: boolean;
}

const opening: Frame = { index: 0, stats: { chaos: 20, freedom: 50, diplomacy: 50, strength: 50 } };

function result({ chaos, freedom, strength, diplomacy }: CampaignStats) {
  if (chaos > 80) return 'destabilized';
  if (freedom > 80) return 'libertarian';
  if (strength > 80) return 'imperial';
  if (diplomacy > 80) return 'federation';
  return 'equilibrium';
}

/** The timeline's interactive diorama has its own scenario IDs. Never write these to an episode save. */
export default function StrategyTable({ chapter }: { chapter: Chapter }) {
  const { t } = useTranslation('strategy');
  const [frames, setFrames] = useState<Frame[]>([opening]);
  const { id, interactiveScenarios: scenarios, alternativeTimelines } = chapter;
  const registration = campaignSimulationRegistry[id];
  const snapshots = useMemo(() => {
    if (!registration || !scenarios?.length) return [];
    const history: string[] = [];
    return frames.map(({ index, stats, choice }, step) => {
      if (choice) history.push(choice.id);
      const scenario = scenarios[index];
      const state = registration.buildState({
        scenario, stats, history: [...history], currentScenarioIndex: index, scenarios, alternativeTimelines,
      });
      const label = step === frames.length - 1 ? t('components-simulation:controls.live')
        : t('components-simulation:controls.step', { n: step + 1 });
      return { id: scenario.id + ':' + step, label, step, state };
    });
  }, [alternativeTimelines, frames, registration, scenarios, t]);

  if (!registration || !scenarios?.length) return null;
  const { View3D } = registration;
  const { index, stats, choice, complete } = frames[frames.length - 1];
  const scene = scenarios[index];
  const key = 'chapter-' + id + ':scenarios.';
  const previous = frames[frames.length - 2];
  const branch = alternativeTimelines.find(item => item.id === choice?.linkedTimelineId);
  const outcome = 'outcomes.' + result(stats);

  function choose(action: StoryChoice) {
    if (!scenarios) return;
    const updated = { ...stats };
    for (const { stat, value } of action.modifiers ?? []) {
      if (!Object.prototype.hasOwnProperty.call(updated, stat)) continue;
      const name = stat as keyof CampaignStats;
      updated[name] = Math.max(0, Math.min(100, updated[name] + value));
    }
    const target = scenarios.findIndex(item => item.id === action.nextSceneId);
    const next = target < 0 ? index + 1 : target;
    const done = next >= scenarios.length || alternativeTimelines.some(item => item.id === action.linkedTimelineId);
    setFrames([...frames, { stats: updated, index: done ? index : next, choice: action, complete: done }]);
  }

  return <div className="table-layout">
    <View3D snapshots={snapshots}/>
    <section aria-live="polite">
      <dl>{Object.entries(stats).map(([name,value]) =>
        <div key={name}><dt>{t('stats.' + name)}</dt><dd>{value}</dd></div>)}</dl>
      {choice && <p className="effect">{t(key + scenarios[previous.index].id + '.choices.' + choice.id + '.consequence', { defaultValue: choice.consequence })}</p>}
      {complete ? <>
        {branch ? <Link className="launch" to={`/timeline/${id}/${branch.id}`} onClick={() => window.scrollTo(0,0)}>
          {t('chapter-' + id + ':timelines.' + branch.id + '.title', { defaultValue: branch.title })} →
        </Link> : <>
          <h3>{t(outcome + '.title')}</h3>
          <p>{t(outcome + '.desc')}</p>
          <h4>{t('world_status.title')}</h4><p>{t('world_status.default')}</p>
        </>}
        <button onClick={() => setFrames([opening])}>{t('components-experience:journey.fresh')}</button>
      </> : <>
        <h3>{t(key + scene.id + '.title', { defaultValue: scene.title })}</h3>
        <p>{t(key + scene.id + '.text', { defaultValue: scene.text })}</p>
        {scene.choices?.map(action => <button key={action.id} onClick={() => choose(action)}>
          {t(key + scene.id + '.choices.' + action.id + '.text', { defaultValue: action.text })}
          <small>{action.modifiers?.map(({stat, value}) =>
            t('stats.' + stat) + ' ' + (value > 0 ? '+' : '') + value).join(' · ')}</small>
        </button>)}
      </>}
    </section>
  </div>;
}
