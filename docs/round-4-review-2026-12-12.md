# Round 4 · Capture guide

Run `pnpm dev` and use the local origin printed by Vite. The links assume http://127.0.0.1:5173. If your port differs, copy the path beside each link onto your own origin. Production ignores the review parameters.

- **Ending** opens the record with a replayed decision history. Remove `&record=1` to see the witness first. Flag order follows the playthrough. Battle outcomes in these links are staged.
- **After the decision** opens the changed street. Continue advances to the destination. The other controls inspect the register, the witness and their workplace. To start at the investigation itself, use the choice link. These links leave the run and discovered endings on disk untouched.
- **Continue** opens the normal game. Advance until a choice, inspect a numbered source, exit, then check the episode card on `/` and `/chapters` or the episode page at `/chapters/<id>`. Continue should restore the investigation with the source checked. Try again immediately after choosing to restore the consequence. Battles resume from briefing. Completed runs clear the active save. Use the same browser and origin.
- **Loading** can be held at each of the three presentation stages on [`/experience/timur-legacy?loading=1`](http://127.0.0.1:5173/experience/timur-legacy?loading=1), [`/experience/timur-legacy?loading=2`](http://127.0.0.1:5173/experience/timur-legacy?loading=2) and [`/experience/timur-legacy?loading=3`](http://127.0.0.1:5173/experience/timur-legacy?loading=3). These views do not time the real load.

## Capture the fixes

| View | Route |
| --- | --- |
| First visit | `/` in a fresh profile, or How to play → Take the guided tour |
| Data center | [`/experience/ai-revolution?beat=explore-datacenter`](http://127.0.0.1:5173/experience/ai-revolution?beat=explore-datacenter) |
| Sarajevo | [`/experience/world-war-1?beat=explore-sarajevo`](http://127.0.0.1:5173/experience/world-war-1?beat=explore-sarajevo) |
| Westminster | [`/experience/world-war-2?beat=explore-london`](http://127.0.0.1:5173/experience/world-war-2?beat=explore-london) |
| Samarkand phone objective | [`/experience/timur-legacy?beat=explore-city`](http://127.0.0.1:5173/experience/timur-legacy?beat=explore-city) |
| Paris | [`/experience/french-revolution?beat=bastille-battle`](http://127.0.0.1:5173/experience/french-revolution?beat=bastille-battle) |
| Yorktown | [`/experience/us-independence?beat=yorktown-allied`](http://127.0.0.1:5173/experience/us-independence?beat=yorktown-allied) |
| Pusan | [`/experience/korea-destiny?beat=pusan-battle`](http://127.0.0.1:5173/experience/korea-destiny?beat=pusan-battle) |
| Mars | [`/experience/future-earth?beat=explore-olympus`](http://127.0.0.1:5173/experience/future-earth?beat=explore-olympus) |
| Moscow | [`/experience/ussr-collapse?beat=square`](http://127.0.0.1:5173/experience/ussr-collapse?beat=square) |
| Petrograd | [`/experience/lenin-revolution?beat=district`](http://127.0.0.1:5173/experience/lenin-revolution?beat=district) |
| Wuhan | [`/experience/covid-pandemic?beat=explore-hospital`](http://127.0.0.1:5173/experience/covid-pandemic?beat=explore-hospital) |

## timur-legacy

- Ending (unified-succession) [`/experience/timur-legacy?beat=ending&flags=path-consolidate,heir-pir,khans-negotiated,succession-secured&record=1`](http://127.0.0.1:5173/experience/timur-legacy?beat=ending&flags=path-consolidate,heir-pir,khans-negotiated,succession-secured&record=1)
- Investigate [`/experience/timur-legacy?beat=council-choice`](http://127.0.0.1:5173/experience/timur-legacy?beat=council-choice)
- March east · [`/experience/timur-legacy?beat=east-march&flags=path-east`](http://127.0.0.1:5173/experience/timur-legacy?beat=east-march&flags=path-east)
- Settle the succession · [`/experience/timur-legacy?beat=consolidate-cinematic&flags=path-consolidate`](http://127.0.0.1:5173/experience/timur-legacy?beat=consolidate-cinematic&flags=path-consolidate)
- Ride west · [`/experience/timur-legacy?beat=west-march&flags=path-west`](http://127.0.0.1:5173/experience/timur-legacy?beat=west-march&flags=path-west)
- Continue [`/experience/timur-legacy?play=1`](http://127.0.0.1:5173/experience/timur-legacy?play=1)

## ai-revolution

- Ending (partnership) [`/experience/ai-revolution?beat=ending&flags=talk,ubi,rights&record=1`](http://127.0.0.1:5173/experience/ai-revolution?beat=ending&flags=talk,ubi,rights&record=1)
- Investigate [`/experience/ai-revolution?beat=awakening-choice`](http://127.0.0.1:5173/experience/ai-revolution?beat=awakening-choice)
- Talk to It · [`/experience/ai-revolution?beat=talk-outcome&flags=talk`](http://127.0.0.1:5173/experience/ai-revolution?beat=talk-outcome&flags=talk)
- Lock It In · [`/experience/ai-revolution?beat=contain-outcome&flags=contain`](http://127.0.0.1:5173/experience/ai-revolution?beat=contain-outcome&flags=contain)
- Pull the Handle · [`/experience/ai-revolution?beat=shutdown-outcome&flags=shutdown`](http://127.0.0.1:5173/experience/ai-revolution?beat=shutdown-outcome&flags=shutdown)
- Continue [`/experience/ai-revolution?play=1`](http://127.0.0.1:5173/experience/ai-revolution?play=1)

## cold-war

- Ending (wall-falls) [`/experience/cold-war?beat=ending&flags=airlift,quarantine,secret-deal,hold-sdi&record=1`](http://127.0.0.1:5173/experience/cold-war?beat=ending&flags=airlift,quarantine,secret-deal,hold-sdi&record=1)
- Investigate [`/experience/cold-war?beat=berlin-choice`](http://127.0.0.1:5173/experience/cold-war?beat=berlin-choice)
- Supply the City by Air · [`/experience/cold-war?beat=airlift&flags=airlift`](http://127.0.0.1:5173/experience/cold-war?beat=airlift&flags=airlift)
- Send an Armed Convoy · [`/experience/cold-war?beat=convoy-battle&flags=convoy`](http://127.0.0.1:5173/experience/cold-war?beat=convoy-battle&flags=convoy)
- Leave Berlin · [`/experience/cold-war?beat=berlin-lost&flags=withdraw`](http://127.0.0.1:5173/experience/cold-war?beat=berlin-lost&flags=withdraw)
- Continue [`/experience/cold-war?play=1`](http://127.0.0.1:5173/experience/cold-war?play=1)

## covid-pandemic

- Ending (our-history) [`/experience/covid-pandemic?beat=ending&flags=silence,lockdown,protect&record=1`](http://127.0.0.1:5173/experience/covid-pandemic?beat=ending&flags=silence,lockdown,protect&record=1)
- Investigate [`/experience/covid-pandemic?beat=warning-choice`](http://127.0.0.1:5173/experience/covid-pandemic?beat=warning-choice)
- Obey the Order · [`/experience/covid-pandemic?beat=silence-outcome&flags=silence`](http://127.0.0.1:5173/experience/covid-pandemic?beat=silence-outcome&flags=silence)
- Sound the Alarm · [`/experience/covid-pandemic?beat=warn-outcome&flags=warn`](http://127.0.0.1:5173/experience/covid-pandemic?beat=warn-outcome&flags=warn)
- Continue [`/experience/covid-pandemic?play=1`](http://127.0.0.1:5173/experience/covid-pandemic?play=1)

## french-revolution

- Ending (napoleonic-empire) [`/experience/french-revolution?beat=ending&flags=stormed,bastille:victory,arrested,valmy:victory,regicide,thermidor,coup,marengo:victory&record=1`](http://127.0.0.1:5173/experience/french-revolution?beat=ending&flags=stormed,bastille:victory,arrested,valmy:victory,regicide,thermidor,coup,marengo:victory&record=1)
- Investigate [`/experience/french-revolution?beat=bastille-choice`](http://127.0.0.1:5173/experience/french-revolution?beat=bastille-choice)
- Storm the Fortress · [`/experience/french-revolution?beat=bastille-battle&flags=stormed`](http://127.0.0.1:5173/experience/french-revolution?beat=bastille-battle&flags=stormed)
- One More Parley · [`/experience/french-revolution?beat=varennes-intro&flags=parley`](http://127.0.0.1:5173/experience/french-revolution?beat=varennes-intro&flags=parley)
- Continue [`/experience/french-revolution?play=1`](http://127.0.0.1:5173/experience/french-revolution?play=1)

## future-earth

- Ending (among-the-stars) [`/experience/future-earth?beat=ending&flags=unify,coup:victory,recognize,join&record=1`](http://127.0.0.1:5173/experience/future-earth?beat=ending&flags=unify,coup:victory,recognize,join&record=1)
- Investigate [`/experience/future-earth?beat=filter-choice`](http://127.0.0.1:5173/experience/future-earth?beat=filter-choice)
- One World Federation · [`/experience/future-earth?beat=raskin-moves&flags=unify`](http://127.0.0.1:5173/experience/future-earth?beat=raskin-moves&flags=unify)
- Leave Our Bodies Behind · [`/experience/future-earth?beat=upload&flags=upload`](http://127.0.0.1:5173/experience/future-earth?beat=upload&flags=upload)
- Strike First · [`/experience/future-earth?beat=launch&flags=strike`](http://127.0.0.1:5173/experience/future-earth?beat=launch&flags=strike)
- Continue [`/experience/future-earth?play=1`](http://127.0.0.1:5173/experience/future-earth?play=1)

## hitler-rise

- Ending (downfall) [`/experience/hitler-rise?beat=ending&flags=hold,odeon:victory,lenient,appointed,decree,one-charge&record=1`](http://127.0.0.1:5173/experience/hitler-rise?beat=ending&flags=hold,odeon:victory,lenient,appointed,decree,one-charge&record=1)
- Investigate [`/experience/hitler-rise?beat=putsch-choice`](http://127.0.0.1:5173/experience/hitler-rise?beat=putsch-choice)
- Hold the Line · [`/experience/hitler-rise?beat=odeon-battle&flags=hold`](http://127.0.0.1:5173/experience/hitler-rise?beat=odeon-battle&flags=hold)
- Step Aside · [`/experience/hitler-rise?beat=putsch-wins&flags=let-pass`](http://127.0.0.1:5173/experience/hitler-rise?beat=putsch-wins&flags=let-pass)
- Seize the Front Row · [`/experience/hitler-rise?beat=early-arrest&flags=early-arrest`](http://127.0.0.1:5173/experience/hitler-rise?beat=early-arrest&flags=early-arrest)
- Continue [`/experience/hitler-rise?play=1`](http://127.0.0.1:5173/experience/hitler-rise?play=1)

## korea-destiny

- Ending (armistice) [`/experience/korea-destiny?beat=ending&flags=separate-gov,pusan:victory,inchon,to-the-yalu,chosin:defeat,fire-macarthur&record=1`](http://127.0.0.1:5173/experience/korea-destiny?beat=ending&flags=separate-gov,pusan:victory,inchon,to-the-yalu,chosin:defeat,fire-macarthur&record=1)
- Investigate [`/experience/korea-destiny?beat=trusteeship-choice`](http://127.0.0.1:5173/experience/korea-destiny?beat=trusteeship-choice)
- Accept the Trusteeship · [`/experience/korea-destiny?beat=one-korea&flags=trusteeship`](http://127.0.0.1:5173/experience/korea-destiny?beat=one-korea&flags=trusteeship)
- Form a Southern Government · [`/experience/korea-destiny?beat=division&flags=separate-gov`](http://127.0.0.1:5173/experience/korea-destiny?beat=division&flags=separate-gov)
- Continue [`/experience/korea-destiny?play=1`](http://127.0.0.1:5173/experience/korea-destiny?play=1)

## lenin-revolution

- Ending (consolidation) [`/experience/lenin-revolution?beat=end&flags=accountable,party,dissolve&record=1`](http://127.0.0.1:5173/experience/lenin-revolution?beat=end&flags=accountable,party,dissolve&record=1)
- Investigate [`/experience/lenin-revolution?beat=supply`](http://127.0.0.1:5173/experience/lenin-revolution?beat=supply)
- Publish a joint ration ledger · [`/experience/lenin-revolution?beat=ledger-result&flags=accountable`](http://127.0.0.1:5173/experience/lenin-revolution?beat=ledger-result&flags=accountable)
- Seize the dispatch office · [`/experience/lenin-revolution?beat=guards-result&flags=coerced`](http://127.0.0.1:5173/experience/lenin-revolution?beat=guards-result&flags=coerced)
- Leave supply to the ministry · [`/experience/lenin-revolution?beat=defer-result&flags=deferred`](http://127.0.0.1:5173/experience/lenin-revolution?beat=defer-result&flags=deferred)
- Continue [`/experience/lenin-revolution?play=1`](http://127.0.0.1:5173/experience/lenin-revolution?play=1)

## lincoln-era

- Ending (union-restored) [`/experience/lincoln-era?beat=ending&flags=buyout,immediate-buyout,war,antietam:victory,emancipation,held-ridge,gettysburg:victory,went-to-play&record=1`](http://127.0.0.1:5173/experience/lincoln-era?beat=ending&flags=buyout,immediate-buyout,war,antietam:victory,emancipation,held-ridge,gettysburg:victory,went-to-play&record=1)
- Investigate [`/experience/lincoln-era?beat=election-choice`](http://127.0.0.1:5173/experience/lincoln-era?beat=election-choice)
- Block Slavery’s Expansion · [`/experience/lincoln-era?beat=inauguration&flags=hold-firm`](http://127.0.0.1:5173/experience/lincoln-era?beat=inauguration&flags=hold-firm)
- Offer to Buy Freedom · [`/experience/lincoln-era?beat=buyout-choice&flags=buyout`](http://127.0.0.1:5173/experience/lincoln-era?beat=buyout-choice&flags=buyout)
- Continue [`/experience/lincoln-era?play=1`](http://127.0.0.1:5173/experience/lincoln-era?play=1)

## russian-empire

- Ending (suppression) [`/experience/russian-empire?beat=ending&flags=russia:suppression&record=1`](http://127.0.0.1:5173/experience/russian-empire?beat=ending&flags=russia:suppression&record=1)
- Investigate [`/experience/russian-empire?beat=negotiation`](http://127.0.0.1:5173/experience/russian-empire?beat=negotiation)
- A charter begins · [`/experience/russian-empire?beat=charter&flags=russia:charter`](http://127.0.0.1:5173/experience/russian-empire?beat=charter&flags=russia:charter)
- A winter truce · [`/experience/russian-empire?beat=truce&flags=russia:truce`](http://127.0.0.1:5173/experience/russian-empire?beat=truce&flags=russia:truce)
- The second oath prevails · [`/experience/russian-empire?beat=suppression&flags=russia:suppression`](http://127.0.0.1:5173/experience/russian-empire?beat=suppression&flags=russia:suppression)
- Continue [`/experience/russian-empire?play=1`](http://127.0.0.1:5173/experience/russian-empire?play=1)

## us-independence

- Ending (united-states) [`/experience/us-independence?beat=ending&flags=olive-branch,declared,late-declaration,drilled,alliance,yorktown:victory,constitution&record=1`](http://127.0.0.1:5173/experience/us-independence?beat=ending&flags=olive-branch,declared,late-declaration,drilled,alliance,yorktown:victory,constitution&record=1)
- Investigate [`/experience/us-independence?beat=declaration-choice`](http://127.0.0.1:5173/experience/us-independence?beat=declaration-choice)
- Declare Independence · [`/experience/us-independence?beat=london-reaction&flags=declared`](http://127.0.0.1:5173/experience/us-independence?beat=london-reaction&flags=declared)
- Send Franklin to Negotiate · [`/experience/us-independence?beat=london-talks&flags=olive-branch`](http://127.0.0.1:5173/experience/us-independence?beat=london-talks&flags=olive-branch)
- Continue [`/experience/us-independence?play=1`](http://127.0.0.1:5173/experience/us-independence?play=1)

## ussr-collapse

- Ending (protected) [`/experience/ussr-collapse?beat=ending&flags=consent,supply,rights,sovereign,coordination&record=1`](http://127.0.0.1:5173/experience/ussr-collapse?beat=ending&flags=consent,supply,rights,sovereign,coordination&record=1)
- Investigate [`/experience/ussr-collapse?beat=mandate`](http://127.0.0.1:5173/experience/ussr-collapse?beat=mandate)
- Seek separate mandates · [`/experience/ussr-collapse?beat=dialogue&flags=consent`](http://127.0.0.1:5173/experience/ussr-collapse?beat=dialogue&flags=consent)
- Demand central compliance · [`/experience/ussr-collapse?beat=pressure&flags=pressure`](http://127.0.0.1:5173/experience/ussr-collapse?beat=pressure&flags=pressure)
- Continue [`/experience/ussr-collapse?play=1`](http://127.0.0.1:5173/experience/ussr-collapse?play=1)

## world-war-1

- Ending (versailles) [`/experience/world-war-1?beat=ending&flags=reversed,blank-cheque,wheeled,marne:defeat,sent-telegram,kaiserschlacht:defeat,accepted-armistice&record=1`](http://127.0.0.1:5173/experience/world-war-1?beat=ending&flags=reversed,blank-cheque,wheeled,marne:defeat,sent-telegram,kaiserschlacht:defeat,accepted-armistice&record=1)
- Investigate [`/experience/world-war-1?beat=sarajevo-choice`](http://127.0.0.1:5173/experience/world-war-1?beat=sarajevo-choice)
- "Drive On! Straight Ahead!" · [`/experience/world-war-1?beat=escape&flags=sped-away`](http://127.0.0.1:5173/experience/world-war-1?beat=escape&flags=sped-away)
- Back Up to the Quay · [`/experience/world-war-1?beat=shots&flags=reversed`](http://127.0.0.1:5173/experience/world-war-1?beat=shots&flags=reversed)
- Continue [`/experience/world-war-1?play=1`](http://127.0.0.1:5173/experience/world-war-1?play=1)

## world-war-2

- Ending (allied-victory) [`/experience/world-war-2?beat=ending&flags=appeased,fought-on,radar,midway-ambush,alamein:victory,go-june-6,omaha:victory&record=1`](http://127.0.0.1:5173/experience/world-war-2?beat=ending&flags=appeased,fought-on,radar,midway-ambush,alamein:victory,go-june-6,omaha:victory&record=1)
- Investigate [`/experience/world-war-2?beat=munich-choice`](http://127.0.0.1:5173/experience/world-war-2?beat=munich-choice)
- Sign at Munich · [`/experience/world-war-2?beat=peace-for-our-time&flags=appeased`](http://127.0.0.1:5173/experience/world-war-2?beat=peace-for-our-time&flags=appeased)
- Stand by Czechoslovakia · [`/experience/world-war-2?beat=sudeten-intro&flags=resisted`](http://127.0.0.1:5173/experience/world-war-2?beat=sudeten-intro&flags=resisted)
- Continue [`/experience/world-war-2?play=1`](http://127.0.0.1:5173/experience/world-war-2?play=1)
