# Round 1 historical likeness

The shared 3D head now sculpts the skull, jaw, nose, cheeks, lids, lips, and ear relief. It uses per-person hairlines, beard shapes, glasses, pigments, and headwear. Vertex color carries the skin, hair, and small details on a single opaque mesh. The material colors for the neck and sculpted hands follow the same skin profile. The character controls and localized strings did not need changes.

## Portrait review

Chromium rendered each study at 127.0.0.1:5201 using the real shared character component in a temporary side-by-side review page. This produced 62 portrait comparisons and one unpictured period study. The individual paired screenshots are in `.qa/shots/r1-fix/likeness/` as `<portrait chapter>--<portrait filename without extension>.png`. The scores assess identity and readability in those close-ups. Several supplied crops are stylized faces. The Nicholas II crop does not show enough of his face for a comparison. The first-time-player target of 9 is still open.

| Character | Episode | Portrait | Likeness score 1–10 | Notes |
| --- | --- | --- | ---: | --- |
| Emir Timur | Timur’s Legacy | [WebP](../../../public/images/chapters/timur-legacy/faces/emir-timur.webp) | 7 | Fur-wrapped metal helmet, amber-brown skin, weathered brow, and grey beard. The lower face and scar need stronger asymmetry. |
| Shah Rukh | Timur’s Legacy | [WebP](../../../public/images/chapters/timur-legacy/faces/shahrukh.webp) | 7 | Dark wrap, longer nose, and greying beard. The cheek and mouth are still smoother than the reference. |
| Ulugh Beg | Timur’s Legacy | [WebP](../../../public/images/chapters/timur-legacy/faces/ulugh-beg.webp) | 7 | Brown wrap, narrow eyes, and tapered dark beard. The painted profile has a stronger brow and nose bridge. |
| Pir Muhammad | Timur’s Legacy | — | 7 (period design) | Ivory wrap and short dark beard give him a younger silhouette. No portrait is available for an identity score. |
| Benjamin Franklin | US Independence | [WebP](../../../public/images/chapters/us-independence/faces/benjamin-franklin.webp) | 7 | Bare crown, long swept side hair, and round spectacles read at a glance. The mouth and jowls need more specificity. |
| George Washington | US Independence | [WebP](../../../public/images/chapters/us-independence/faces/george-washington.webp) | 7 | Powdered rolls, queue, long nose, and broad chin. The tricorne helps the silhouette and the lower face needs stronger planes. |
| King George III | US Independence | [WebP](../../../public/images/chapters/us-independence/faces/king-george-iii.webp) | 6 | Crown, powdered wig, wide nose, and heavy cheeks. The silhouette identifies his rank more readily than his face. |
| Thomas Jefferson | US Independence | [WebP](../../../public/images/chapters/us-independence/faces/thomas-jefferson.webp) | 6 | Reddish queue and narrow face carry the likeness. Sharper cheek planes and a less rounded jaw would bring it closer. |
| Georges Danton | French Revolution | [WebP](../../../public/images/chapters/french-revolution/faces/jacques-danton.webp) | 6 | Broad cheekbones, coarse brow, wide nose, and a scar cue. He still looks less rugged than the supplied painting. |
| Louis XVI | French Revolution | [WebP](../../../public/images/chapters/french-revolution/faces/louis-xvi.webp) | 7 | Powdered hair, long convex nose, soft cheeks, and lowered mouth. The trial uses his bare-headed costume. |
| Marie Antoinette | French Revolution | [WebP](../../../public/images/chapters/french-revolution/faces/marie-antoinette.webp) | 7 | High powdered pouf, blue-grey eyes, and rouged cheeks. The sculpt simplifies the smaller features and the soft jawline. |
| Napoleon Bonaparte | French Revolution | [WebP](../../../public/images/chapters/french-revolution/faces/napoleon-bonaparte.webp) | 8 | Folded black bicorne, cockade, dark temple hair, and long nose. The portrait has a more angular brow and firmer lips. |
| Maximilien Robespierre | French Revolution | [WebP](../../../public/images/chapters/french-revolution/faces/robespierre.webp) | 6 | Narrow jaw, powdered wig, and heavy sockets. The pointed chin and lean cheeks need more definition. |
| Abraham Lincoln | Lincoln Era | [WebP](../../../public/images/chapters/lincoln-era/faces/abraham-lincoln.webp) | 8 | Tall hat, lean face, deep brow, and beard following the jaw without a moustache. The cheek hollows could be more asymmetric. |
| Frederick Douglass | Lincoln Era | [WebP](../../../public/images/chapters/lincoln-era/faces/frederick-douglass.webp) | 8 | Silver mane, full grey beard, and broad nose give a distinct silhouette. The reference crop is a simplified illustration. |
| Robert E. Lee | Lincoln Era | [WebP](../../../public/images/chapters/lincoln-era/faces/robert-e-lee.webp) | 7 | White beard and moustache, soft eyes, and light slouch hat. The cheeks look fuller than the archival face. |
| Ulysses S. Grant | Lincoln Era | [WebP](../../../public/images/chapters/lincoln-era/faces/ulysses-s-grant.webp) | 7 | Brown squared beard, narrower eyes, dark hat, and straighter nose. The brow could look more stern. |
| Archduke Franz Ferdinand | World War I | [WebP](../../../public/images/chapters/world-war-1/faces/archduke-franz-ferdinand.webp) | 7 | Broad dark moustache and a plumed hat. The crop is a simplified illustration and the cheeks need more definition. |
| Kaiser Wilhelm II | World War I | [WebP](../../../public/images/chapters/world-war-1/faces/kaiser-wilhelm-ii.webp) | 7 | Upturned moustache, narrow head, and spiked helmet. The moustache should read more strongly at game distance. |
| Woodrow Wilson | World War I | [WebP](../../../public/images/chapters/world-war-1/faces/woodrow-wilson.webp) | 7 | Pince-nez, grey side part, prominent chin, and narrow face. His lower face still looks too soft. |
| Bernard Montgomery | World War II | [WebP](../../../public/images/chapters/world-war-2/faces/bernard-montgomery.webp) | 7 | Asymmetric beret, two badges, narrow head, and clipped grey moustache. The face still looks youthful. |
| Dwight D. Eisenhower | World War II | [WebP](../../../public/images/chapters/world-war-2/faces/dwight-d-eisenhower.webp) | 6 | Bald crown and broad cheeks under the service cap. The familiar smile is too subdued. |
| Erwin Rommel | World War II | [WebP](../../../public/images/chapters/world-war-2/faces/erwin-rommel.webp) | 6 | Narrow nose and a firmer jaw under a lighter service cap. The portrait crop gives little individual anatomical detail. |
| Franklin D. Roosevelt | World War II | [WebP](../../../public/images/chapters/world-war-2/faces/franklin-d-roosevelt.webp) | 7 | Pince-nez, combed greying hair, and a wide mouth. The smile and chin could be more distinctive. |
| Winston Churchill | World War II | [WebP](../../../public/images/chapters/world-war-2/faces/winston-churchill.webp) | 8 | Low cheeks, jowls, receding hair, Homburg, and cigar create a recognizable silhouette. The brow needs more weight. |
| Douglas MacArthur | Korea Destiny | [WebP](../../../public/images/chapters/korea-destiny/faces/douglas-macarthur.webp) | 8 | Field cap, corn-cob pipe, long nose, and square chin. His characteristic folds around the mouth need more relief. |
| Harry S. Truman | Korea Destiny | [WebP](../../../public/images/chapters/korea-destiny/faces/harry-s-truman.webp) | 7 | Round wire frames, grey side part, fine nose, and lifted mouth corners. The crop is a simplified illustration. |
| Kim Il-sung | Korea Destiny | [WebP](../../../public/images/chapters/korea-destiny/faces/kim-il-sung.webp) | 7 | Black side part, fuller jaw, and low eyelids. The temples and chin should read more clearly in profile. |
| Peng Dehuai | Korea Destiny | [WebP](../../../public/images/chapters/korea-destiny/faces/peng-dehuai.webp) | 6 | Compact square face, close-cropped hair, strong brow, and service cap. The crop provides limited identifying detail. |
| Syngman Rhee | Korea Destiny | [WebP](../../../public/images/chapters/korea-destiny/faces/syngman-rhee.webp) | 7 | High receding hairline, narrow lids, weathered brow, and downturned mouth. The portrait has stronger cheek folds. |
| Alexandra Kollontai | Lenin Revolution | [WebP](../../../public/images/chapters/lenin-revolution/faces/alexandra-kollontai.webp) | 6 | Dark center part, broad cheeks, and a firm mouth. The render reads younger than the crop. |
| Joseph Stalin | Lenin Revolution | [WebP](../../../public/images/chapters/lenin-revolution/faces/joseph-stalin.webp) | 7 | Dark swept hair and a broad walrus moustache. The distinctive cheeks, heavy brows, and moustache density need a stronger match. |
| Leon Trotsky | Lenin Revolution | [WebP](../../../public/images/chapters/lenin-revolution/faces/leon-trotsky.webp) | 7 | Round spectacles, swept hair, and pointed goatee. The albedo is warm and the facial planes remain simplified. |
| Vladimir Lenin | Lenin Revolution | [WebP](../../../public/images/chapters/lenin-revolution/faces/vladimir-lenin.webp) | 7 | Bald crown, pointed goatee, and narrow moustache. The stored portrait wears a cap and has a heavier brow and eye sockets. |
| Alexander II | Russian Empire chapter | [WebP](../../../public/images/chapters/russian-empire/faces/alexander-ii.webp) | 7 | Large cheek whiskers, curled moustache, and long nose. The gap between moustache and side whiskers is still wide. |
| Catherine the Great | Russian Empire chapter | [WebP](../../../public/images/chapters/russian-empire/faces/catherine-the-great.webp) | 7 | Powdered pouf, pale rose skin, small lips, and round cheeks. The face still needs more portrait-specific structure. |
| Grigori Rasputin | Russian Empire chapter | [WebP](../../../public/images/chapters/russian-empire/faces/grigori-rasputin.webp) | 7 | Long middle-parted hair, beard, and narrow stare. The render lacks the roughness of the crop. |
| Ivan the Terrible | Russian Empire chapter | [WebP](../../../public/images/chapters/russian-empire/faces/ivan-the-terrible.webp) | 7 | Brown fur cap, grey-tipped beard, high brow, and long nose. The stare is less severe than the painting. |
| Nicholas II | Russian Empire chapter | [WebP](../../../public/images/chapters/russian-empire/faces/nicholas-ii.webp) | — | The crop shows mainly a shoulder and part of the head. The cap, beard, and moustache are provisional for close-up comparison. |
| Peter the Great | Russian Empire chapter | [WebP](../../../public/images/chapters/russian-empire/faces/peter-the-great.webp) | 6 | Dark side hair, narrow curling moustache, and long face. Forehead shape and the prominent eyes need more definition. |
| Boris Yeltsin | USSR Collapse chapter | [WebP](../../../public/images/chapters/ussr-collapse/faces/boris-yeltsin.webp) | 7 | White swept hair, full cheeks, low eyelids, and ruddy sampled palette. The blue eyes and nose could read more clearly. |
| Erich Honecker | USSR Collapse chapter | [WebP](../../../public/images/chapters/ussr-collapse/faces/erich-honecker.webp) | 7 | Heavy rectangular glasses, receding grey hair, and a square chin. Subtle asymmetry would help. |
| Helmut Kohl | USSR Collapse chapter | [WebP](../../../public/images/chapters/ussr-collapse/faces/helmut-kohl.webp) | 7 | Large cheeks, strong jowls, receding hair, and rectangular glasses. The mouth remains too neutral. |
| Lech Wałęsa | USSR Collapse chapter | [WebP](../../../public/images/chapters/ussr-collapse/faces/lech-walesa.webp) | 7 | Dark side part, wide jaw, and walrus moustache. A heavier moustache and eye folds would make him more distinct. |
| Nicolae Ceaușescu | USSR Collapse chapter | [WebP](../../../public/images/chapters/ussr-collapse/faces/nicolae-ceausescu.webp) | 6 | Swept-back hair, broad cheekbones, and tight-lidded eyes. The nose and mouth need more distinct shapes. |
| Václav Havel | USSR Collapse chapter | [WebP](../../../public/images/chapters/ussr-collapse/faces/vaclav-havel.webp) | 6 | Receding hair, lean cheeks, and fine moustache. The portrait reads older and more angular. |
| Fidel Castro | Cold War chapter | [WebP](../../../public/images/chapters/cold-war/faces/fidel-castro.webp) | 7 | Olive field cap, long dark beard, and heavy brows. The jaw and beard edge are too tidy. |
| Harry S. Truman | Cold War chapter | [WebP](../../../public/images/chapters/cold-war/faces/harry-s-truman.webp) | 7 | Round glasses, pale grey hair, and clean jaw. The grayscale crop informed shape and the albedo was warmed. |
| John F. Kennedy | Cold War chapter | [WebP](../../../public/images/chapters/cold-war/faces/john-f-kennedy.webp) | 6 | Swept hair, blue eyes, and broad jaw. The photographed grin needs a larger opening and sharper mouth corners. |
| Joseph Stalin | Cold War chapter | [WebP](../../../public/images/chapters/cold-war/faces/joseph-stalin.webp) | 7 | Greyed swept hair and moustache for the later portrait. Cheek depth and the nose bridge still differ. |
| Mikhail Gorbachev | USSR Collapse narration / Cold War chapter | [WebP](../../../public/images/chapters/cold-war/faces/mikhail-gorbachev.webp) | 8 | Bare scalp, irregular forehead birthmark, broad nose, and low lids. The mouth and posture differ from the reference. |
| Nikita Khrushchev | Cold War chapter | [WebP](../../../public/images/chapters/cold-war/faces/nikita-khrushchev.webp) | 6 | Bald head, very broad cheeks, and a wide mouth. The grin is too subdued. |
| Ronald Reagan | Cold War chapter | [WebP](../../../public/images/chapters/cold-war/faces/ronald-reagan.webp) | 6 | Dark swept hair, broad jaw, and raised mouth corners. The cheeks and smile retain generic shapes. |
| Winston Churchill | Cold War chapter | [WebP](../../../public/images/chapters/cold-war/faces/winston-churchill.webp) | 7 | Bare-headed later variant with jowls and a cigar. The reference has a stronger frown and heavier lids. |
| Gustav Stresemann | Hitler’s Rise chapter | [WebP](../../../public/images/chapters/hitler-rise/faces/gustav-stresemann.webp) | 6 | Bald crown, compact face, and short moustache. The cheek and mouth shapes are too generic. |
| Joseph Goebbels | Hitler’s Rise chapter | [WebP](../../../public/images/chapters/hitler-rise/faces/joseph-goebbels.webp) | 6 | Receding dark hair, narrow jaws, and high cheekbones. The photo has deeper eye sockets and more angular cheeks. |
| Paul von Hindenburg | Hitler’s Rise chapter | [WebP](../../../public/images/chapters/hitler-rise/faces/paul-von-hindenburg.webp) | 7 | Bristly grey moustache, deep-set eyes, and broad face. The spiked helmet is an outfit choice for the study. |
| Ada Lovelace | AI Revolution chapter | [WebP](../../../public/images/chapters/ai-revolution/faces/ada-lovelace.webp) | 6 | Dark center part, soft jaw, and grey-blue eyes. The period hairstyle and chin could be more distinctive. |
| Alan Turing | AI Revolution chapter | [WebP](../../../public/images/chapters/ai-revolution/faces/alan-turing.webp) | 6 | Dark side part, straight nose, and heavy brow. The direct study omits the contemplative hand pose in the crop. |
| Demis Hassabis | AI Revolution chapter | [WebP](../../../public/images/chapters/ai-revolution/faces/demis-hassabis.webp) | 7 | Dark rectangular glasses and short black side part. The lower cheeks need more definition. |
| Elon Musk | AI Revolution chapter | [WebP](../../../public/images/chapters/ai-revolution/faces/elon-musk.webp) | 6 | Narrower lids and short side part. The crop is strongly lit and the model lacks the portrait’s cheek profile. |
| Geoffrey Hinton | AI Revolution chapter | [WebP](../../../public/images/chapters/ai-revolution/faces/geoffrey-hinton.webp) | 7 | Wire glasses, receding grey hair, and a long narrow nose. Crow’s-feet and the chin need more relief. |
| Sam Altman | AI Revolution chapter | [WebP](../../../public/images/chapters/ai-revolution/faces/sam-altman.webp) | 6 | Chestnut hair, narrow jaw, and light eyes. The face needs more asymmetry in the brow and mouth. |

The supplied crops and sampled palette are the primary references. Additional archival references cover Wilson, Truman, Douglass, Grant, and Lee. [Wilson, Library of Congress](https://www.loc.gov/item/2018704326/), [Truman, Truman Library](https://www.trumanlibrary.gov/photograph-records/64-244), [Douglass, National Portrait Gallery](https://npg.si.edu/exhibition/one-life-frederick-douglass), [Grant, National Portrait Gallery](https://npg.si.edu/portraits/collection-search?edan_fq%5B0%5D=date%3A%221861-1885%22&edan_fq%5B1%5D=name%3A%22Grant%2C+Ulysses+Simpson%22&edan_q=%2A%3A%2A&page=2), [Lee, National Portrait Gallery](https://npg.si.edu/img2/edu/sum02.pdf#page=8).

## In-game appearance

The live beat frames used English at a desktop viewport in Chromium’s low quality tier. The beat scores assess how readily the player can recognize the cast from the game camera. The separate `close--` captures use the head and headwear taken from the live scene and lit for inspection.

| Episode | Beat | Likeness readability 1–10 | Notes |
| --- | --- | ---: | --- |
| French Revolution | `explore-paris` | 4 | Danton is a small figure in the establishing shot. |
| French Revolution | `bastille-choice` | 6 | Danton’s broad face reads, but his mouth and brows need more character. |
| French Revolution | `kings-trial` | 6 | Louis, Robespierre, and Danton have different face shapes and hair silhouettes. The game camera favors their costumes. |
| French Revolution | `thermidor-cinematic` | 5 | Robespierre is distant during the arrest. |
| French Revolution | `brumaire-choice` | 8 | Napoleon’s bicorne and long face stand out in the aisle. |
| French Revolution | `directory-cinematic` | 7 | Napoleon’s profile is readable at the start of the scene. |
| French Revolution | `girondin-cinematic` | 6 | The dock shot shows Louis’s uncrowned head in three-quarter view. |
| French Revolution | `eternal-terror` | 6 | Danton’s broad face is visible on the scaffold at the start of the scene. |
| French Revolution | `terror-intro` | 5 | Robespierre’s wig anchors the silhouette, with little facial detail visible from the plaza shot. |
| French Revolution | `terror-choice` | 6 | Hair and facial width distinguish the two speakers. |
| French Revolution | `clemency-cinematic` | 6 | Danton’s broad face is visible while the camera moves in. |
| French Revolution | `varennes-intro` | 7 | The second narration line frames both faces close enough to distinguish their features. Torch light clips some cheek detail. |
| French Revolution | `varennes-choice` | 6 | Marie’s pouf and Louis’s wider face show as they stand under the arch. |
| French Revolution | `constitution-cinematic` | 6 | Louis is centrally framed under the crown. His nose and face shape remain subdued at this distance. |
| French Revolution | `empire-cinematic` | 7 | Napoleon remains recognizable from his bicorne in the field shot. |
| World War I | `america-enters` | 5 | Wilson’s spectacles are clear in the extracted close-up. The opening camera is too wide to see them. |

## Needs shared change

| Render path | Beat for review | Integration needed |
| --- | --- | --- |
| Timur’s Legacy, `world/WorldScene.tsx` and `world/samarkandDetails.tsx` | `explore-city`, `council-choice`, `khan-crisis-pir`, `otrar-choice` | Mount the shared heads for Timur, Shah Rukh, Ulugh Beg, and Pir Muhammad on the period bodies. Preserve the existing gestures and bedside staging. |
| US Independence, `world/colonial/people.tsx` | `declaration-choice`, `london-talks`, `valley-forge-choice`, `paris-choice` | Use the profiles for Franklin, Jefferson, George III, Washington, and the Louis XVI cameo in the local cast. |
| Lincoln Era, `world/civilwar/figures.tsx` | `emancipation-choice`, `gettysburg-lost`, `grant-comes` | Use the profiles for Lincoln, Douglass, Lee, and Grant on the local animated bodies. |
| World War I, `world/greatwar/people.tsx` | `explore-sarajevo`, `conference` | The Archduke and the Kaiser use local heads. Wilson’s `america-enters` beat goes through the shared head. |
| World War II, `world/ww2/portraits.tsx` | `cabinet-1940`, `pearl-harbor`, `alamein-intro`, `southwick-intro` | Use the shared head in the five bespoke officer figures. |
| Korea Destiny, `world/korea/figures.tsx` | `trusteeship-choice`, `truman`, `incheon-choice`, `china-enters` | Use the shared head on the local models for Rhee, Kim, Truman, MacArthur, and Peng. |
| Lenin Revolution, `world/petrograd/figures.tsx` | `mandate` | Replace Lenin’s local photo plane and base sphere with the sculpt. Stalin, Trotsky, and Kollontai have chapter portraits and study profiles. |
| USSR Collapse, `world/union1991.tsx` | `december` | Gorbachev is mentioned in narration. Add a named actor placement if the playable story should show him. His study uses the Cold War chapter portrait. |
| Russian Empire, USSR Collapse, AI Revolution, Cold War, Hitler’s Rise | Chapter portraits | Their other profiles were rendered in the review page. These portraits currently lack corresponding playable named cast placements. |

The local rigs can use `getLikeness({ id })` with a cast ID such as `franklin` or a portrait ID such as `mikhail-gorbachev`, then mount `LikenessHead` and optional `LikenessHeadpiece` at their existing head pivots. A portrait path selects the appropriate variant when a figure has multiple crops. Preserve each rig’s own body scale, lighting, props, and animation.
