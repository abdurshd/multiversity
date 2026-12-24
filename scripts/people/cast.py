"""Who is who. Avatars were chosen for age, build and hair; clothes and headwear follow the scene's period.

Portrait anchors (marks) are the viewer's left eye, right eye, middle of the mouth and tip of the nose in the
chapter's painted portrait, as fractions of the picture. Only painted portraits are used. People known from
photographs are told by hair, beard, glasses and dress on a neutral face.
"""


def face(path, *marks, **more):
    chapter, name = path.split('/')
    return dict(image=f'{chapter}/faces/{name}.webp', marks=marks, **more)


def suit(color, trousers=None, **more):
    return dict(dye={'torso+arm': (color, dict(keep='light')), 'thigh+calf': trousers or color}, **more)


def uniform(color, trousers=None, **more):
    return dict(dye={'torso+arm': (color, dict(keep='skin')), 'thigh+calf': trousers or color}, **more)


HEROES = {
    # ── Timur ──
    'timur': dict(avatar='Male_Adult_05', garment='open-robe', hat='fur-crown', fur=True, beard=dict(color='#7c7264', style='full', length=.05),
                  face=face('timur-legacy/emir-timur', (.334, .366), (.606, .371), (.49, .714), (.457, .56), tone='#93603f'),
                  materials=dict(cloth='#5d4a22', cloth2='#7a2a22', trim='#c9973a', sash='#26544f', hat='#5a2320', fur='#3c2b1f')),
    'shahrukh': dict(avatar='Male_Adult_05', garment='open-robe', hat='turban', beard=dict(color='#8a8274', style='full', length=.07),
                     face=face('timur-legacy/shahrukh', (.354, .38), (.651, .38), (.5, .766), (.463, .634), tone='#aa764e'),
                     materials=dict(cloth='#24477a', cloth2='#d9cba4', trim='#d9a441', sash='#7d2a2a', hat='#e8e0cc', hat2='#24477a')),
    'pir-muhammad': dict(avatar='Male_Adult_15', garment='robe', hat='timurid-helm', beard=dict(color='#231b16', style='full', length=.015),
                         materials=dict(cloth='#71353b', trim='#b89565', sash='#2f4d56')),
    'ulugh-beg': dict(avatar='Male_Adult_15', garment='open-robe', hat='turban', beard=dict(color='#2b211a', style='full', length=.03),
                      face=face('timur-legacy/ulugh-beg', (.357, .371), (.614, .38), (.486, .674), (.529, .543), tone='#9f6845'),
                      materials=dict(cloth='#4d2443', cloth2='#cfc0a0', trim='#2ab3a6', sash='#c08a3a', hat='#efe8d6', hat2='#4d2443')),
    # ── American independence ──
    'washington': dict(avatar='Business_Male_03', garment='tailcoat', shell=True, vest=.07, cuffs=True, cravat=True, hair='wig', epaulettes=True, buttons=[-.085, .085], hat='tricorne',
                       stockings='#e9e2d2', boots='#1d1815', dye={'torso': '#dccb9b', 'thigh': '#dccb9b'},
                       face=face('us-independence/george-washington', (.371, .389), (.66, .386), (.514, .749), (.457, .614), tone='#c98f72'),
                       materials=dict(cloth='#24375c', trim='#d6c08a', hat='#17181c', linen='#f1ece0', hair='#d8d2c6')),
    'franklin': dict(avatar='Male_Adult_13', garment='tailcoat', shell=True, vest=.08, cuffs=True, cravat=True, stockings='#e6dfce', buttons=[-.09], glasses='round',
                     dye={'torso': ('#8a7452', dict(contrast=0)), 'thigh': '#5b4330'}, hair=dict(length=.1), bald=True,
                     face=face('us-independence/benjamin-franklin', (.52, .406), (.729, .42), (.6, .674), (.651, .543), tone='#c69273', strength=.75),
                     materials=dict(cloth='#5b4330', trim='#6f543c', linen='#f1ece0', hair='#a9a196')),
    'jefferson': dict(avatar='Business_Male_03', garment='tailcoat', shell=True, vest=.07, cuffs=True, cravat=True, stockings='#efe8d8', buttons=[-.085, .085],
                      dye={'torso': '#c9a96a', 'thigh': '#e6dcc4'}, hair=dict(wave=.0015),
                      face=face('us-independence/thomas-jefferson', (.32, .377), (.629, .38), (.5, .729), (.543, .571), tone='#c78a6c'),
                      materials=dict(cloth='#6d2f2a', trim='#6d2f2a', linen='#f3eee2', hair='#9a5a3e')),
    'king-george': dict(avatar='Business_Male_07', garment='tailcoat', shell=True, vest=.075, cuffs=True, cravat=True, hair='wig', fur=True, sashover=False, stockings='#f0eadc', buttons=[-.09, .09],
                        epaulettes=True, dye={'torso': '#e3d2a0', 'thigh': '#efe6d0'}, bald=True,
                        face=face('us-independence/king-george-iii', (.357, .394), (.634, .389), (.5, .714), (.491, .571), tone='#c28b6d'),
                        materials=dict(cloth='#8c1023', trim='#c9a24a', linen='#f6f1e6', hair='#d9d3c8', fur='#efeae0')),
    # ── French Revolution ──
    'louis': dict(avatar='Business_Male_07', garment='tailcoat', shell=True, vest=.08, cuffs=True, cravat=True, hair='wig', fur=True, stockings='#f2ecdf', buttons=[-.09, .09], bald=True,
                  dye={'torso': '#e6dcc0', 'thigh': '#efe6d0'}, epaulettes='flat',
                  face=face('french-revolution/louis-xvi', (.366, .423), (.629, .397), (.514, .706), (.451, .563), tone='#c99a7c'),
                  materials=dict(cloth='#24408f', trim='#c9a24a', linen='#f6f1e6', hair='#ddd7cb', fur='#efeae0')),
    'marie-antoinette': dict(avatar='Female_Adult_07', garment='dress', flare=.34, folds=15, hair='wig', stand=True,
                             face=face('french-revolution/marie-antoinette', (.36, .4), (.671, .391), (.523, .72), (.5, .586), tone='#deb09c'), bald=True,
                             materials=dict(cloth='#8fa9cc', trim='#e8d9a8', sash='#d08aa0', hair='#e2dcd0')),
    'robespierre': dict(avatar='Business_Male_03', garment='tailcoat', shell=True, vest=.07, cuffs=True, cravat=True, hair='wig', stockings='#efe8d8', buttons=[-.085, .085],
                        dye={'torso': '#d9cfae', 'thigh': '#e6dcc4'},
                        face=face('french-revolution/robespierre', (.414, .36), (.649, .371), (.509, .654), (.549, .543), tone='#bf9176'),
                        materials=dict(cloth='#5e7a4a', trim='#4c653b', linen='#f4efe4', hair='#d5cec1')),
    'danton': dict(avatar='Male_Adult_13', garment='tailcoat', shell=True, vest=.09, cuffs=True, cravat=True, stockings='#d9d2c4', buttons=[-.1], bald=True,
                   dye={'torso': ('#c2a884', dict(contrast=0)), 'thigh': '#3a3a3a'}, hair=dict(wave=.003),
                   face=face('french-revolution/jacques-danton', (.386, .386), (.691, .4), (.5, .7), (.471, .514), tone='#c08665'),
                   materials=dict(cloth='#7a2f24', trim='#a5523e', linen='#efe8da', hair='#9a8f80')),
    'napoleon': dict(avatar='Business_Male_03', garment='tailcoat', shell=True, vest=.075, cuffs=True, stand=True, hat='bicorne', epaulettes=True, buttons=[-.08, .08], boots='#141210',
                     dye={'torso': '#efe9dc', 'thigh': '#efe9dc'},
                     face=face('french-revolution/napoleon-bonaparte', (.343, .377), (.651, .366), (.506, .7), (.48, .563), tone='#c69576'),
                     materials=dict(cloth='#1f2f5a', trim='#a8242c', hat='#15151a')),
    # ── Lincoln ──
    'lincoln': dict(avatar='Business_Male_01', garment='frock', hat='stovepipe', cravat='bow', beard=dict(style='chin', length=.028, color='#2a201a'), **suit('#212327', '#26272a'),
                    face=face('lincoln-era/abraham-lincoln', (.449, .38), (.68, .366), (.586, .686), (.649, .529), tone='#b98667'),
                    materials=dict(cloth='#212327', hat='#17181b', hat2='#0c0c0e', linen='#15161a')),
    'douglass': dict(avatar='Business_Male_05', garment='frock', cravat='bow', beard=dict(style='full', length=.03, color='#c9c5bd'), hair=dict(material='hair', offset=.028, wave=.004), **suit('#22252c'),
                     materials=dict(cloth='#22252c', linen='#e9e4d8', hair='#cfcbc3')),
    'grant': dict(avatar='Male_Adult_02', garment='frock', shell=True, stand=True, hat='slouch', beard=dict(style='full', length=.012, color='#5a3a25'), buttons=[-.05, .05], epaulettes='flat', belt=True, boots='#1a1614', bald=True,
                  dye={'thigh+calf': '#3a4a6e'}, materials=dict(cloth='#1f2b4c', trim='#1a2440', hat='#1a1b1f')),
    'lee': dict(avatar='Male_Adult_03', garment='frock', shell=True, stand=True, hat='slouch', beard=dict(style='full', length=.03, color='#dedad2'), hair=dict(), buttons=[-.05, .05], epaulettes='flat', belt=True, boots='#1a1614',
                dye={'thigh+calf': '#5f6266'}, materials=dict(cloth='#777b80', trim='#c8a85c', hat='#8f8b7d', hair='#dedad2')),
    # ── First World War ──
    'franz-ferdinand': dict(avatar='Pilot_Male_01', garment='tunic', shell=True, stand=True, cap=.055, hat='plumed', beard=dict(style='whiskers', color='#33261d'), buttons=[0], rows=6, epaulettes='flat', sashover=True,
                            dye={'thigh+calf': '#1c1c22'}, boots='#121113', materials=dict(cloth='#86a4c4', trim='#c23a35', sash='#c8a24a', hat='#16171b', plume='#2f6a4c')),
    'kaiser': dict(avatar='Pilot_Male_02', garment='tunic', shell=True, stand=True, cap=.055, hat='pickelhaube', beard=dict(style='moustache', color='#5d4c3b'), buttons=[-.05, .05], rows=6, epaulettes='flat', belt=True, fur=False,
                   dye={'thigh+calf': '#2e2f33'}, boots='#121113', materials=dict(cloth='#5f6553', trim='#b03a35')),
    'wilson': dict(avatar='Male_Adult_03', garment='frock', cravat='bow', glasses='pince-nez', **suit('#1f2024', '#2c2d31'), materials=dict(cloth='#1f2024', linen='#e9e4d8')),
    # ── Second World War ──
    'churchill': dict(avatar='Business_Male_07', garment='frock', shell=True, vest=.075, hat='homburg', cravat='bow', bottom=.12, dye={'torso': '#24252b', 'thigh+calf': '#2a2a30'},
                      materials=dict(cloth='#1f2026', hat='#151517', hat2='#26262b', linen='#1a1b20')),
    'roosevelt': dict(avatar='Male_Adult_03', glasses='pince-nez', cravat='bow', **suit('#2b3040'), materials=dict(linen='#23242a')),
    'eisenhower': dict(avatar='Pilot_Male_02', garment='tunic', cap=.055, hat='peaked-cap', **uniform('#5a5638', '#7a6e52'), materials=dict(cloth='#5a5638', hat='#6b6a48', hat2='#4d482f')),
    'montgomery': dict(avatar='Police_Male_01', cap=.05, hat='beret', beard=dict(style='moustache', color='#7a6a54'), **uniform('#9c8a62', '#8e7c56'), materials=dict(hat='#17171a')),
    'rommel': dict(avatar='Pilot_Male_01', cap=.055, hat='peaked-cap', garment='tunic', stand=True, boots='#1b1815', **uniform('#8a7f5c', '#8a7e5a'), materials=dict(cloth='#8a7f5c', hat='#8a8466', hat2='#4a4636', trim='#4c5040')),
    # ── Korea ──
    'rhee': dict(avatar='Business_Male_02', hat='homburg', hair=dict(), **suit('#2a2c30'), materials=dict(hat='#2a2a2e', hat2='#1b1b1e', hair='#cfcac1')),
    'kim': dict(avatar='Business_Male_02', garment='tunic', shell=True, stand=True, hat='peaked-cap', buttons=[0], rows=5, boots='#191614', dye={'thigh+calf': '#4a5240'}, materials=dict(cloth='#55603f', hat='#4a5240', hat2='#9a2a2a', trim='#9a2a2a')),
    'truman': dict(avatar='Male_Adult_03', hat='homburg', glasses='round', cravat='bow', **suit('#3a3e4a'), materials=dict(hat='#5a5650', hat2='#34312d', linen='#5d2b30')),
    'macarthur': dict(avatar='Pilot_Male_02', cap=.055, hat='peaked-cap', glasses='square', **uniform('#a8956c', '#a18e64'), materials=dict(hat='#7a6e52', hat2='#c79a4a')),
    'peng': dict(avatar='Business_Male_02', garment='tunic', shell=True, stand=True, hat='forage', buttons=[0], rows=5, puttees='#6f7348', dye={'thigh+calf': '#6f7348'}, materials=dict(cloth='#6f7348', hat='#6a6e46', hat2='#6a6e46')),
    # ── Cold War ──
    'kennedy': dict(avatar='Business_Male_01', **suit('#2b3242')),
    'khrushchev': dict(avatar='Business_Male_07', garment='labcoat', shell=True, vest=.07, bottom=.1, cravat=True, dye={'torso': ('#e6e1d6', dict(contrast=.4)), 'thigh+calf': '#4a4c4f'}, materials=dict(cloth='#4a4c4f', linen='#7a2f35')),
    'castro': dict(avatar='Male_Adult_02', garment='tunic', shell=True, belt=True, hat='kepi', beard=dict(style='full', length=.05, color='#241c17'), bald=True, boots='#191614', dye={'thigh+calf': '#5c6140'}, materials=dict(cloth='#636845', hat='#5c6140', hat2='#5c6140')),
    'reagan': dict(avatar='Business_Male_03', hair=dict(offset=.01, wave=.001), **suit('#3a2f2a'), materials=dict(hair='#3a2820')),
    'gorbachev': dict(avatar='Male_Adult_14', birthmark=True, garment='labcoat', shell=True, vest=.065, bottom=.1, cravat=True, dye={'torso': ('#e9e6df', dict(contrast=.4)), 'thigh+calf': '#3c3f44'}, materials=dict(cloth='#3c3f44', linen='#6d2f35')),
    # ── Weimar ──
    'godin': dict(avatar='Pilot_Male_01', garment='tunic', stand=True, cap=.055, hat='peaked-cap', boots='#171412', **uniform('#3f5b4d', '#34493e'), materials=dict(cloth='#3f5b4d', hat='#34493e', hat2='#222f28', trim='#2f4439')),
    'sergeant': dict(avatar='Police_Male_01', garment='tunic', stand=True, cap=.05, hat='peaked-cap', boots='#171412', beard=dict(style='moustache', color='#5a432f'), **uniform('#46624f', '#34493e'), materials=dict(cloth='#46624f', hat='#34493e', hat2='#222f28')),
    'pensioner': dict(avatar='Male_Adult_03', garment='greatcoat', shell=True, vest=.05, belt=False, hat='homburg', beard=dict(style='moustache', color='#a39c90'), dye={'thigh+calf': '#3a3632'}, held=['staff'], materials=dict(cloth='#57504a', hat='#2c2a28', hat2='#1c1b1a')),
    'neithardt': dict(avatar='Male_Adult_14', garment='robe', beard=dict(style='goatee', color='#8f887c'), sash=False, materials=dict(cloth='#17181b', trim='#e9e4d6', sash='#17181b')),
    'reporter': dict(avatar='Male_Adult_07', garment='labcoat', shell=True, vest=.06, hat='fedora', dye={'thigh+calf': '#3d3329'}, held=['book'], materials=dict(cloth='#5a4a3a', hat='#4a3d30', hat2='#2b231b')),
    'layjudge': dict(avatar='Business_Male_04', garment='frock', cravat='bow', **uniform('#2f3136'), materials=dict(cloth='#2f3136', linen='#e9e4d8')),
    'hindenburg': dict(avatar='Security_Male_01', cap=.05, garment='frock', shell=True, vest=.06, cravat=True, hair=dict(offset=.005), beard=dict(style='whiskers', color='#cfcac0'), dye={'torso': '#e8e3d7', 'thigh+calf': '#2a2b2e'}, materials=dict(cloth='#2d2f33', linen='#efe9dd', hair='#cfcac0')),
    'papen': dict(avatar='Male_Adult_03', garment='frock', cravat='bow', beard=dict(style='moustache', color='#7d766b'), **suit('#33302d', '#4a4640'), materials=dict(cloth='#33302d', linen='#d9d3c6')),
    'schleicher': dict(avatar='Pilot_Male_02', garment='tunic', stand=True, cap=.055, hat='peaked-cap', boots='#171412', **uniform('#62664f', '#55594a'), materials=dict(cloth='#62664f', hat='#5d6150', hat2='#33402f', trim='#33402f')),
    'stresemann': dict(avatar='Business_Male_04', garment='frock', cravat='bow', **uniform('#26272b', '#3a3b40'), materials=dict(cloth='#26272b', linen='#8c8f98')),
    'goebbels': dict(avatar='Business_Male_06', garment='greatcoat', shell=True, vest=.05, belt=False, dye={'thigh+calf': '#2e2b28'}, materials=dict(cloth='#4a443c')),
    'stauffenberg': dict(avatar='Pilot_Male_01', garment='tunic', stand=True, cap=.055, hat='peaked-cap', boots='#171412', eyepatch=True, **uniform('#686c55', '#55594a'), materials=dict(cloth='#686c55', hat='#5d6150', hat2='#33402f', trim='#33402f')),
    'haeften': dict(avatar='Business_Male_01', garment='tunic', shell=True, stand=True, hat='peaked-cap', buttons=[0], boots='#171412', dye={'thigh+calf': '#55594a'}, materials=dict(cloth='#686c55', hat='#5d6150', hat2='#33402f', trim='#33402f')),
    'fellgiebel': dict(avatar='Security_Male_01', garment='tunic', shell=True, stand=True, cap=.05, hat='peaked-cap', glasses='round', buttons=[0], boots='#171412', dye={'thigh+calf': '#55594a'}, materials=dict(cloth='#5c604b', hat='#5d6150', hat2='#33402f', trim='#33402f')),
    # ── Russia ──
    'lenin': dict(avatar='Male_Adult_14', garment='labcoat', shell=True, vest=.07, cravat=True, beard=dict(style='goatee', length=.02, color='#6a3f26'), dye={'torso': '#343a40', 'thigh+calf': '#30363a'}, materials=dict(cloth='#30353b', linen='#3a4a6a')),
    # ── Pandemic ──
    'linmei': dict(avatar='Medical_Female_02'),
    'chen': dict(avatar='Medical_Female_01'),
    'zhao': dict(avatar='Business_Male_02', **suit('#2b2f36')),
    'pm': dict(avatar='Male_Adult_03', **suit('#1f2a44', '#1a2238')),
    'rossi': dict(avatar='Business_Female_04', garment='labcoat', shell=True, vest=.06, dye={'thigh+calf': '#3f6fa8'}, materials=dict(cloth='#3f6fa8')),
    'marco': dict(avatar='Male_Adult_02', dye={'torso+arm': ('#7a3a36', dict(keep='skin'))}),
    'nkosi': dict(avatar='Business_Male_05', **suit('#3d5560', '#2c3a42'), glasses='square'),
    'whitman': dict(avatar='Business_Female_01', dye={'torso+arm': ('#5a2f45', dict(keep='light'))}),
    # ── Artificial intelligence ──
    'maya': dict(avatar='Female_Adult_11', garment='labcoat', shell=True, vest=.075, materials=dict(cloth='#2f5d62')),
    'samir': dict(avatar='Male_Adult_07'),
    'hale': dict(avatar='Business_Male_04', **uniform('#23262c')),
    'rosa': dict(avatar='Female_Adult_09'),
    'whitlock': dict(avatar='Security_Male_01', cap=.05, hat='beret', **uniform('#4d5a3c'), boots='#1a1614', materials=dict(hat='#2c3626')),
    'ada': dict(avatar='Female_Adult_07', garment='dress', flare=.3, folds=17, face=face('ai-revolution/ada-lovelace', (.36, .386), (.629, .377), (.529, .691), (.586, .543), tone='#dcae96'),
                materials=dict(cloth='#4a3a62', trim='#c9b26a', sash='#2f2540')),
    'turing': dict(avatar='Male_Adult_03', hair=dict(offset=.008), dye={'thigh+calf': '#3a352c'}, materials=dict(hair='#2d231c')),
    # ── Year 2100 and after ──
    'steward': dict(avatar='Female_Adult_11', garment='tunic', shell=True, stand=True, hem=.0, dye={'thigh+calf': '#c9d2da'}, belt=True, materials=dict(cloth='#e6ebef', trim='#ffc94a', leather='#ffc94a', gold='#7fe0ff')),
    'okafor': dict(avatar='Business_Male_05', **suit('#2f5d8a', '#25384f')),
    'raskin': dict(avatar='Security_Male_01', cap=.05, hat='beret', **uniform('#3f454c'), boots='#15161a', materials=dict(hat='#24282d')),
    'tanaka': dict(avatar='Medical_Female_02'),
    'ngozi': dict(avatar='Male_Adult_12', dye={'torso+arm': ('#c45a3a', dict(keep='light'))}),
    'bayo': dict(avatar='Construction_Male_03', **uniform('#e0a53a')),
    'lin': dict(avatar='Business_Male_02', garment='tunic', shell=True, stand=True, belt=True, dye={'thigh+calf': '#5a3a2c'}, materials=dict(cloth='#a8563a', trim='#ffcf8a', leather='#3a2a22')),
    'tomas': dict(avatar='Construction_Male_06', cap=.05, hair=dict(), **uniform('#7d6a55'), materials=dict(hair='#4a3525')),
    'admiral': dict(avatar='Pilot_Male_02', garment='tunic', stand=True, epaulettes='flat', **uniform('#dfe6ec'), materials=dict(cloth='#dfe6ec', trim='#5ab0ff')),
    'aura': dict(avatar='Female_Adult_14', garment='tunic', shell=True, stand=True, dye={'thigh+calf': '#b9cbdc'}, belt=True, materials=dict(cloth='#d8e6f2', trim='#64c8ff', leather='#64c8ff')),
    'echo': dict(avatar='Business_Male_05', garment='tunic', shell=True, stand=True, belt=True, dye={'thigh+calf': '#9fb0c6'}, materials=dict(cloth='#b9c6d8', trim='#e8c35a', leather='#e8c35a')),
    'captain': dict(avatar='Female_Adult_09', garment='tunic', shell=True, stand=True, belt=True, epaulettes='flat', dye={'thigh+calf': '#25384f'}, materials=dict(cloth='#2f5d8a', trim='#e8c35a', leather='#25384f')),
    'envoy': dict(avatar='Female_Adult_14', garment='robe', bald=True, stand=True, sash=True, head=dict(length=1.08, jaw=.88),
                  dye={'head': ('#8d7fd6', dict(part='head', contrast=.95)), 'hand': '#8d7fd6'}, materials=dict(cloth='#3a2a6a', trim='#c8a8ff', sash='#c8a8ff')),
    'delegate': dict(avatar='Male_Adult_14', garment='open-robe', bald=True, head=dict(width=1.05, length=1.05),
                     dye={'head': ('#4fae9f', dict(part='head', contrast=.95)), 'hand': '#4fae9f'}, materials=dict(cloth='#1f6a6a', cloth2='#0f3f46', trim='#8af0d8', sash='#8af0d8')),
    'ulugh-boy': dict(avatar='Business_Male_06', garment='robe', hat='turban', materials=dict(cloth='#453564', trim='#e1b774', sash='#8b3235', hat='#efe8d6', hat2='#674478')),
    # ── The local each episode opens with ──
    'local-samarkand-day': dict(avatar='Male_Adult_05', garment='open-robe', hat='turban', beard=dict(color='#47332a', style='full', length=.05), held=['book'],
                                materials=dict(cloth='#164648', cloth2='#d9cba4', trim='#d6a467', sash='#7a4a2a', hat='#efe2c5', hat2='#27695c')),
    'local-philadelphia': dict(avatar='Male_Adult_13', garment='waistcoat', shell=True, vest=.09, glasses='oval', apron=True, stockings='#e2dbcb', dye={'torso+arm': ('#e6dfd0', dict(keep='skin', contrast=0)), 'thigh': '#6b5a43'}, bald=True, hair=dict(length=.06),
                               materials=dict(cloth='#234757', cloth2='#cdbf9f', hair='#635248')),
    'local-paris-1789': dict(avatar='Male_Adult_02', garment='waistcoat', shell=True, vest=.09, apron=True, hat='beret', beard=dict(color='#462b1c', style='moustache'), stockings='#d9d2c0', dye={'torso+arm': ('#e6dfd0', dict(keep='skin')), 'thigh': '#5c5348'},
                             materials=dict(cloth='#7d392d', cloth2='#efe9dc', hat='#efe9dc')),
    'local-senate-1825': dict(avatar='Business_Male_01', garment='frock', cravat='bow', shell=True, vest=.07, beard=dict(color='#44271e', style='whiskers'), held=['book'], dye={'torso': '#b7a888', 'thigh+calf': '#5a5148'},
                              materials=dict(cloth='#406a5b', linen='#efe8da')),
    'local-springfield': dict(avatar='Business_Male_05', garment='waistcoat', shell=True, vest=.08, cravat='bow', beard=dict(color='#221919', style='chin'), dye={'torso+arm': ('#e6e0d2', {}), 'thigh+calf': '#4a463f'},
                              materials=dict(cloth='#475659', linen='#2a2a30')),
    'local-petrograd-1917': dict(avatar='Male_Adult_02', garment='labcoat', shell=True, vest=.05, hat='flatcap', beard=dict(color='#69462e', style='moustache'), boots='#1d1815', dye={'torso': '#7a6a55', 'thigh+calf': '#3d3a35'},
                                 materials=dict(cloth='#6f4c33', hat='#3f372f')),
    'local-sarajevo-1914': dict(avatar='Male_Adult_07', garment='tunic', shell=True, stand=True, hat='kepi', beard=dict(color='#392925', style='moustache'), buttons=[-.05, .05], dye={'thigh+calf': '#3a3230'},
                                materials=dict(cloth='#885044', trim='#c8a24a', hat='#5a342d', hat2='#1c1a1a')),
    'local-munich-1923': dict(avatar='Male_Adult_13', garment='waistcoat', shell=True, vest=.08, glasses='round', apron=True, dye={'torso+arm': ('#dcd6c8', dict(keep='skin', contrast=0)), 'thigh+calf': '#45413c'}, bald=True, hair=dict(),
                              materials=dict(cloth='#61625a', cloth2='#4a5560', hair='#7d7464')),
    'local-london-1940': dict(avatar='Business_Male_06', glasses='round', garment='waistcoat', shell=True, vest=.08, cravat='bow', dye={'torso+arm': ('#d9dde0', {}), 'thigh+calf': '#3d4650'}, materials=dict(cloth='#486979', linen='#6a2a2a')),
    'local-seoul-1945': dict(avatar='Business_Male_02', garment='labcoat', shell=True, vest=.06, hair=dict(), dye={'torso': '#e2dccd', 'thigh+calf': '#4a4e52'}, materials=dict(cloth='#387577', hair='#201b1a')),
    'local-berlin-1948': dict(avatar='Male_Adult_14', garment='waistcoat', shell=True, vest=.08, apron=True, hat='flatcap', dye={'torso+arm': ('#e6e0d2', dict(keep='skin')), 'thigh+calf': '#45413c'}, materials=dict(cloth='#88584a', cloth2='#efe9dc', hat='#6a5a4a')),
    'local-union-square-1991': dict(avatar='Male_Adult_14', garment='labcoat', shell=True, vest=.06, glasses='square', dye={'torso': '#8a7a66', 'thigh+calf': '#3c4048'}, materials=dict(cloth='#5d7087')),
    'local-covid-hospital': dict(avatar='Female_Adult_11', garment='labcoat', shell=True, vest=.05, stand=True, dye={'thigh+calf': '#347d85'}, materials=dict(cloth='#347d85')),
    'local-ai-campus': dict(avatar='Male_Adult_12', glasses='square', dye={'torso+arm': ('#74477c', dict(keep='skin'))}),
    'local-earth-2100': dict(avatar='Male_Adult_12', garment='tunic', shell=True, stand=True, belt=True, dye={'thigh+calf': '#2d4a50'}, materials=dict(cloth='#20828c', trim='#ffcf8a', leather='#3a2a22')),
    'isaac-family': dict(avatar='Business_Female_01', garment='dress', flare=.3, folds=15, apron=True, hat='bonnet', materials=dict(cloth='#724358', cloth2='#ede7da', sash='#ede7da', hat='#dac49a', hat2='#dac49a')),
    # ── The player's own courier in the Timur streets ──
    'witness': dict(avatar='Male_Adult_15', garment='robe', hat='skullcap', pack=True, beard=dict(color='#2a1f18', style='full', density=.8), materials=dict(cloth='#2f6a63', trim='#d9a441', sash='#7d2a2a', hat='#7d2a2a', hat2='#d9a441', pack='#814e31', pack2='#b07648')),
    # ── The player's own traveller in the other walkable streets ──
    'witness-philadelphia': dict(avatar='Male_Adult_13', garment='tailcoat', shell=True, vest=.07, cuffs=True, cravat=True, hat='tricorne', pack=True, stockings='#e2dbcb', dye={'torso': '#cbb994', 'thigh': '#5d5243'}, materials=dict(cloth='#2f4d6b', trim='#dbb574', hat='#1d1c1e', pack='#6b4a30', pack2='#3a2a1e')),
    'witness-paris-1789': dict(avatar='Male_Adult_12', garment='frock', shell=True, vest=.08, cravat=True, hat='slouch', pack=True, stockings='#d9d2c0', dye={'torso': '#c9b98f', 'thigh': '#4e463d'}, materials=dict(cloth='#7a3d30', linen='#efe8da', hat='#2f2722', pack='#6b4a30', pack2='#3a2a1e')),
    'witness-springfield': dict(avatar='Male_Adult_07', garment='frock', shell=True, vest=.08, cravat='bow', hat='slouch', pack=True, dye={'torso': '#a5875a', 'thigh+calf': '#3d3a38'}, materials=dict(cloth='#574638', linen='#2a2a30', hat='#3a2f26', pack='#7a5434', pack2='#3a2a1e')),
    'witness-sarajevo-1914': dict(avatar='Male_Adult_12', garment='frock', shell=True, vest=.07, cravat='bow', hat='homburg', dye={'torso': '#b8a888', 'thigh+calf': '#4b4237'}, held=['book'], materials=dict(cloth='#5f5340', linen='#7a2a2a', hat='#3d3529', hat2='#1c1b1a')),
    'witness-london-1940': dict(avatar='Female_Adult_09', garment='greatcoat', shell=True, vest=.04, hat='bowler', dye={'thigh+calf': '#4a4038'}, materials=dict(cloth='#38536f', hat='#28394c', hat2='#a9803f')),
    'witness-seoul-1945': dict(avatar='Business_Male_02', garment='greatcoat', shell=True, vest=.06, belt=False, hat='fedora', dye={'torso': '#e2dccd', 'thigh+calf': '#3d3a35'}, materials=dict(cloth='#6b5f48', hat='#4a3f30', hat2='#231d17')),
    'witness-berlin-1948': dict(avatar='Pilot_Male_03', garment='tunic', shell=True, belt=True, hat='peaked-cap', cap=.055, dye={'thigh+calf': '#8a7d5e'}, materials=dict(cloth='#5a5f42', hat='#5a5f42', hat2='#3a2a1e')),
}

# Crowds and soldiers. A white or pale cloth takes the colour each figure is given in the scene.
CROWD = {
    'timurid-man': dict(avatar='Male_Adult_15', garment='robe', hat='turban', materials=dict(cloth='#e8e2d6', trim='#b98d45', sash='#7a5a33', hat='#ece4d2', hat2='#7d2a2a')),
    'timurid-elder': dict(avatar='Male_Adult_05', garment='open-robe', hat='skullcap', beard=dict(color='#9a9184', style='full', length=.05), materials=dict(cloth='#e8e2d6', cloth2='#cdbb93', trim='#b98d45', sash='#6d2a28', hat='#3a4a5c', hat2='#c9a14a')),
    'timurid-woman': dict(avatar='Female_Adult_06', garment='dress', flare=.12, materials=dict(cloth='#e8e2d6', sash='#a9813f', trim='#b98d45')),
    'timurid-spear': dict(avatar='Male_Adult_15', garment='robe', hem=.3, hat='timurid-helm', held=['spear'], boots='#33241a', materials=dict(cloth='#e8e2d6', trim='#6c7178', sash='#5a4430')),
    'timurid-archer': dict(avatar='Male_Adult_05', garment='robe', hem=.3, hat='fur-crown', held=['bow'], beard=dict(color='#241b15', style='full'), boots='#33241a', materials=dict(cloth='#e8e2d6', trim='#8a6a3a', sash='#5a4430', hat='#7d2a2a', fur='#4a382a')),
    'timurid-rider': dict(avatar='Male_Adult_15', garment='robe', hem=.3, hat='timurid-helm', held=['saber'], boots='#33241a', materials=dict(cloth='#e8e2d6', trim='#6c7178', sash='#5a4430')),
    'colonial-man': dict(avatar='Business_Male_03', garment='tailcoat', shell=True, vest=.07, cuffs=True, cravat=True, hat='tricorne', stockings='#e2dbcb', dye={'torso': '#cbb994', 'thigh': '#8b7a5c'}, materials=dict(cloth='#e8e2d6', trim='#8d7d63', hat='#1d1c1e')),
    'colonial-worker': dict(avatar='Male_Adult_02', garment='waistcoat', hat='slouch', stockings='#d9d2c0', dye={'torso+arm': ('#ddd6c6', dict(keep='skin')), 'thigh': '#6b5a43'}, shell=True, vest=.1, materials=dict(cloth='#e8e2d6', hat='#4a3a2b', gold='#3a2d22'), sleeves=False),
    'colonial-woman': dict(avatar='Female_Adult_07', garment='dress', flare=.24, folds=13, apron=True, hat='bonnet', materials=dict(cloth='#e8e2d6', cloth2='#ede7da', sash='#ede7da', hat='#efe9dc', hat2='#efe9dc')),
    'musketeer': dict(avatar='Male_Adult_02', bald=True, garment='tailcoat', shell=True, vest=.065, cuffs=True, stand=True, hat='tricorne', straps='cross', pack=True, stockings='#26231f', dye={'torso': '#e6dfce', 'thigh': '#e6dfce'}, held=['musket'], materials=dict(cloth='#e8e2d6', trim='#e3dac4', hat='#1a1a1c')),
    'grenadier': dict(avatar='Business_Male_03', garment='tailcoat', shell=True, vest=.065, cuffs=True, stand=True, hat='shako', straps='cross', pack=True, epaulettes=True, stockings='#26231f', dye={'torso': '#efe9dc', 'thigh': '#efe9dc'}, held=['musket'], materials=dict(cloth='#e8e2d6', trim='#a8302f', hat='#1a1a1c', gold='#b03a35')),
    'hussar': dict(avatar='Business_Male_03', garment='tunic', shell=True, stand=True, hat='shako', straps='single', boots='#161412', dye={'thigh+calf': '#d8d0bd'}, held=['saber'], buttons=[-.05, 0, .05], materials=dict(cloth='#e8e2d6', trim='#c79a4a', hat='#1a1a1c')),
    'sansculotte': dict(avatar='Male_Adult_13', garment='waistcoat', shell=True, vest=.08, hat='beret', dye={'torso+arm': ('#d8d0bf', dict(contrast=0)), 'thigh+calf': '#5c6a7c'}, materials=dict(cloth='#e8e2d6', hat='#b0302b', leather='#b0302b')),
    'victorian-man': dict(avatar='Business_Male_01', garment='frock', hat='tophat', cravat='bow', shell=True, vest=.07, dye={'torso': '#a89c86', 'thigh+calf': '#4b4a4c'}, materials=dict(cloth='#d8d2c6', hat='#1b1b1e', hat2='#0e0e10', linen='#2a2a30')),
    'victorian-woman': dict(avatar='Female_Adult_09', garment='dress', flare=.33, folds=17, hat='bonnet', materials=dict(cloth='#e8e2d6', sash='#3a3230', hat='#cdbf9f', hat2='#cdbf9f')),
    'worker': dict(avatar='Business_Male_04', hat='flatcap', dye={'torso+arm': ('#8c7f6c', {}), 'thigh+calf': '#4a443c'}, tint=.8, materials=dict(hat='#4e463c')),
    'civilwar': dict(avatar='Male_Adult_02', bald=True, garment='frock', shell=True, stand=True, belt=True, hat='kepi', straps='single', pack=True, buttons=[0], dye={'thigh+calf': '#c9c4b8'}, tint=1, tinted=('thigh', 'calf'), held=['rifle'], dyed=('cloth', 'hat'), beard=dict(color='#3d2b1f', style='full', density=.8), materials=dict(cloth='#d8d2c6', hat='#d8d2c6', hat2='#26262b', strap='#26211d')),
    'civilwar-rider': dict(avatar='Male_Adult_02', bald=True, garment='tunic', shell=True, stand=True, belt=True, hat='slouch', boots='#161412', held=['saber'], dyed=('cloth', 'hat'), dye={'thigh+calf': '#c9c4b8'}, tint=1, tinted=('thigh', 'calf'), beard=dict(color='#3d2b1f', style='moustache'), materials=dict(cloth='#d8d2c6', hat='#d8d2c6')),
    'guard-1825': dict(avatar='Business_Male_03', garment='tailcoat', shell=True, stand=True, cuffs=True, hat='shako', straps='cross', pack=True, epaulettes=True, dye={'thigh+calf': '#e6e0d2'}, held=['musket'], materials=dict(cloth='#d8d2c6', trim='#a8302f', hat='#17181a', gold='#b03a35')),
    'greatcoat-1917': dict(avatar='Male_Adult_02', bald=True, garment='greatcoat', shell=True, stand=True, hat='papakha', straps='single', boots='#1d1815', held=['rifle'], dye={'thigh+calf': '#5d5a48'}, materials=dict(cloth='#d8d2c6', fur='#4b433a', strap='#4a3826')),
    'coat-man': dict(avatar='Male_Adult_07', garment='greatcoat', shell=True, vest=.05, belt=False, hat='fedora', dye={'thigh+calf': '#45413c'}, materials=dict(cloth='#d8d2c6', hat='#4a443c', hat2='#26231f')),
    'coat-woman': dict(avatar='Female_Adult_09', garment='dress', flare=.1, hem=.24, hat='bowler', materials=dict(cloth='#d8d2c6', sash='#3a3230', hat='#7a6a58', hat2='#2e2723')),
    'headscarf-woman': dict(avatar='Female_Adult_06', garment='dress', flare=.12, hem=.1, materials=dict(cloth='#d8d2c6', sash='#4a4038')),
    'hanbok-woman': dict(avatar='Female_Adult_11', garment='dress', flare=.3, folds=17, materials=dict(cloth='#eee8dc', sash='#c0504a', trim='#eee8dc')),
    'hanbok-man': dict(avatar='Business_Male_02', garment='robe', hem=.16, hat='gat', materials=dict(cloth='#eee8dc', trim='#eee8dc', sash='#8c94a0', hat='#1a1a1c', hat2='#1a1a1c')),
    'soldier-1914': dict(avatar='Male_Adult_02', bald=True, garment='tunic', shell=True, stand=True, belt=True, straps='pack', pack=True, hat='kepi', puttees='#8c8672', dye={'thigh+calf': '#c9c4b8'}, tint=1, tinted=('thigh', 'calf'), held=['rifle'], dyed=('cloth', 'hat'), materials=dict(cloth='#d8d2c6', hat='#d8d2c6', hat2='#7a2a28', strap='#5a4430')),
}
for name, hat in (('brodie', 'brodie'), ('adrian', 'adrian'), ('stahlhelm', 'stahlhelm'), ('pickelhaube', 'pickelhaube')):
    CROWD[name] = dict(CROWD['soldier-1914'], hat=hat, dyed=('cloth', 'helmet'), materials=dict(cloth='#d8d2c6', helmet='#b9b6a8', strap='#5a4430', leather='#2b211b'))
CROWD.update({
    # indoors: no hats
    'colonial-gent': dict(CROWD['colonial-man'], avatar='Male_Adult_03', hat=None),
    'victorian-gent': dict(CROWD['victorian-man'], avatar='Male_Adult_14', hat=None, beard=dict(color='#4a3a2c', style='full', length=.01)),
    'suit-man': dict(avatar='Business_Male_01', **suit('#cfcbc4'), tint=.95, tinted=('torso', 'arm', 'thigh', 'calf')),
    'suit-elder': dict(avatar='Male_Adult_03', **suit('#cfcbc4'), tint=.95, tinted=('torso', 'arm', 'thigh', 'calf')),
    'suit-broad': dict(avatar='Business_Male_04', **uniform('#cfcbc4'), tint=.95, tinted=('torso', 'arm', 'thigh', 'calf')),
    'suit-woman': dict(avatar='Business_Female_02', tint=.5),
    'm1': dict(avatar='Construction_Male_05', cap=.05, hat='m1', **uniform('#cfc9b8'), tint=1, tinted=('torso', 'arm', 'thigh', 'calf'), boots='#4a3324', boot='mid', straps='pack', pack=True, belt=False, held=['rifle'], dyed=('helmet', 'pack'), materials=dict(helmet='#a8a894', pack='#a8a58c', strap='#8d8468', pack2='#8d8468')),
    'sailor': dict(avatar='Construction_Male_05', cap=.05, **uniform('#cfc9b8'), hair=dict(), tint=1, tinted=('torso', 'arm', 'thigh', 'calf'), materials=dict(hair='#3a2a1f')),
    'police': dict(avatar='Police_Male_01', garment='greatcoat', cap=.05, hat='peaked-cap', **uniform('#cfc9b8'), tint=1, tinted=('torso', 'arm', 'thigh', 'calf'), dyed=('cloth', 'hat'), boots='#171412', materials=dict(cloth='#cfc9b8', hat='#cfc9b8', hat2='#5a2a28')),
    'modern-man-1': dict(avatar='Male_Adult_02', tint=.6), 'modern-man-2': dict(avatar='Male_Adult_07', tint=.4), 'modern-man-3': dict(avatar='Male_Adult_12', tint=.3), 'modern-man-4': dict(avatar='Business_Male_06', tint=.7),
    'modern-man-5': dict(avatar='Business_Male_02'), 'modern-man-6': dict(avatar='Male_Adult_14', tint=.6),
    'modern-woman-1': dict(avatar='Female_Adult_02', tint=.7), 'modern-woman-2': dict(avatar='Female_Adult_14', tint=.7), 'modern-woman-3': dict(avatar='Business_Female_01', tint=.4), 'modern-woman-4': dict(avatar='Female_Adult_11', tint=.5),
    'modern-woman-5': dict(avatar='Female_Adult_06', tint=.5),
    'doctor': dict(avatar='Medical_Male_03'), 'nurse': dict(avatar='Medical_Female_01', tint=.8), 'medic': dict(avatar='Medical_Male_04'), 'doctor-woman': dict(avatar='Medical_Female_02'),
    'suited': dict(avatar='Construction_Male_06', cap=.05, hat='hardhood', **uniform('#e6eaee'), tint=.9, tinted=('torso', 'arm', 'thigh', 'calf'), dyed=(), materials=dict(hat='#e9eef2')),
    'future-man': dict(avatar='Business_Male_05', garment='tunic', shell=True, stand=True, belt=True, dye={'thigh+calf': '#c9d2da'}, materials=dict(cloth='#e6ebef', trim='#7fe0ff', leather='#3a4a5a')),
    'future-woman': dict(avatar='Female_Adult_14', garment='tunic', shell=True, stand=True, belt=True, dye={'thigh+calf': '#c9d2da'}, materials=dict(cloth='#e6ebef', trim='#7fe0ff', leather='#3a4a5a')),
})

CAST = [dict(v, id=k) for k, v in HEROES.items()] + [dict(v, id='c-' + k, crowd=True) for k, v in CROWD.items()]
