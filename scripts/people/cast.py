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
    if trousers is None:  # one piece: dyed in one go, or the shares of torso and leg would show as patches
        return dict(dye={'torso+arm+thigh+calf': (color, dict(keep='skin'))}, **more)
    return dict(dye={'torso+arm': (color, dict(keep='skin')), 'thigh+calf': trousers}, **more)


HEROES = {

    # ── Timur ──
    'timur': dict(avatar='Male_Adult_05', garment='open-robe', hat='fur-crown', fur=True, beard=dict(color='#7c7264', style='full', length=.05),
                  face=face('timur-legacy/emir-timur', (.334, .366), (.606, .371), (.49, .714), (.457, .56), tone='#93603f'),
                  materials=dict(cloth='#5d4a22', cloth2='#7a2a22', trim='#c9973a', sash='#26544f', hat='#5a2320', fur='#3c2b1f')),
    # the last night at Otrar: a linen shirt, so nothing stands up under the covers
    'timur-abed': dict(avatar='Male_Adult_05', garment='tunic', shell=True, stand=True, belt=False, hat='skullcap', beard=dict(color='#7c7264', style='full', length=.05),
                       dye={'thigh+calf': '#d5c9b0'},
                       face=face('timur-legacy/emir-timur', (.334, .366), (.606, .371), (.49, .714), (.457, .56), tone='#93603f'),
                       materials=dict(cloth='#ded3bc', hat='#e4dac4', hat2='#b8954f')),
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
    # Virginia, 1781: no portraits of the time are used, only dress, age and build
    'james': dict(avatar='Business_Male_05', garment='waistcoat', shell=True, vest=.08, cravat=True, stockings='#d9d2c0', dye={'torso+arm': ('#e2dccb', dict(contrast=0)), 'thigh': '#6b5a43'}, sleeves=False,
                  materials=dict(cloth='#7a5a38', linen='#efe8da', gold='#3a2d22')),
    'lafayette': dict(avatar='Business_Male_01', bald=True, garment='tailcoat', shell=True, vest=.07, cuffs=True, cravat=True, hair='wig', epaulettes=True, buttons=[-.085, .085], stockings='#efe9dc', boots='#1d1815', dye={'torso': '#efe9dc', 'thigh': '#efe9dc'},
                      materials=dict(cloth='#24375c', trim='#d6c08a', linen='#f1ece0', hair='#a87a54', gold='#d8ab4c')),
    'cornwallis': dict(avatar='Business_Male_07', garment='tailcoat', shell=True, vest=.08, cuffs=True, cravat=True, hair='wig', bald=True, epaulettes=True, buttons=[-.09, .09], stockings='#efe9dc', boots='#1d1815', dye={'torso': '#efe9dc', 'thigh': '#efe9dc'},
                       materials=dict(cloth='#9c2028', trim='#24315c', linen='#f6f1e6', hair='#cfc8bb', gold='#d8ab4c')),
    'jefferson': dict(avatar='Business_Male_03', garment='tailcoat', shell=True, vest=.07, cuffs=True, cravat=True, stockings='#efe8d8', buttons=[-.085, .085],
                      dye={'torso': '#c9a96a', 'thigh': '#e6dcc4'}, hair=dict(wave=.0015),
                      face=face('us-independence/thomas-jefferson', (.32, .377), (.629, .38), (.5, .729), (.543, .571), tone='#c78a6c'),
                      materials=dict(cloth='#6d2f2a', trim='#6d2f2a', linen='#f3eee2', hair='#9a5a3e')),
    'king-george': dict(avatar='Business_Male_07', garment='tailcoat', shell=True, vest=.075, cuffs=True, cravat=True, hair='wig', fur=.1, stockings='#f0eadc', buttons=[-.09, .09],
                        epaulettes=True, dye={'torso': '#e3d2a0', 'thigh': '#efe6d0'}, bald=True,
                        face=face('us-independence/king-george-iii', (.357, .394), (.634, .389), (.5, .714), (.491, .571), tone='#c28b6d'),
                        materials=dict(cloth='#8c1023', trim='#c9a24a', linen='#f6f1e6', hair='#d9d3c8', fur='#efeae0')),
    # ── French Revolution ──
    'louis': dict(avatar='Business_Male_07', garment='tailcoat', shell=True, vest=.08, cuffs=True, cravat=True, hair='wig', fur=.1, stockings='#f2ecdf', buttons=[-.09, .09], bald=True,
                  dye={'torso': '#e6dcc0', 'thigh': '#efe6d0'}, epaulettes='flat',
                  face=face('french-revolution/louis-xvi', (.366, .423), (.629, .397), (.514, .706), (.451, .563), tone='#c99a7c'),
                  materials=dict(cloth='#24408f', trim='#c9a24a', linen='#f6f1e6', hair='#ddd7cb', fur='#efeae0')),
    'marie-antoinette': dict(avatar='Female_Adult_07', garment='dress', flare=.34, folds=15, hair='wig', neck='none', stand=True,
                             face=face('french-revolution/marie-antoinette', (.36, .4), (.671, .391), (.523, .72), (.5, .586), tone='#deb09c'), bald=True,
                             materials=dict(cloth='#8fa9cc', trim='#e8d9a8', sash='#d08aa0', hair='#e2dcd0')),
    'robespierre': dict(avatar='Business_Male_03', garment='tailcoat', shell=True, vest=.07, cuffs=True, cravat=True, hair='wig', stockings='#efe8d8', buttons=[-.085, .085],
                        dye={'torso': '#d9cfae', 'thigh': '#e6dcc4'},
                        face=face('french-revolution/robespierre', (.414, .36), (.649, .371), (.509, .654), (.549, .543), tone='#bf9176'),
                        materials=dict(cloth='#5e7a4a', trim='#4c653b', linen='#f4efe4', hair='#d5cec1')),
    # his portrait has the mouth open, which on a living face looks like a wound
    'danton': dict(avatar='Male_Adult_13', garment='tailcoat', shell=True, vest=.09, cuffs=True, cravat=True, stockings='#d9d2c4', buttons=[-.1], bald=True,
                   dye={'torso': ('#c2a884', dict(contrast=0)), 'thigh': '#3a3a3a'}, hair=dict(wave=.003, length=.03), head=dict(width=1.1, jaw=1.12), tone='#c08665', age=.3,
                   materials=dict(cloth='#7a2f24', trim='#a5523e', linen='#efe8da', hair='#8a7d6d')),
    'napoleon': dict(avatar='Business_Male_03', garment='tailcoat', shell=True, vest=.075, cuffs=True, stand=True, hat='bicorne', epaulettes=True, buttons=[-.08, .08], boots='#141210',
                     dye={'torso': '#efe9dc', 'thigh': '#efe9dc'},
                     face=face('french-revolution/napoleon-bonaparte', (.343, .377), (.651, .366), (.506, .7), (.48, .563), tone='#c69576'),
                     materials=dict(cloth='#1f2f5a', trim='#a8242c', hat='#15151a')),
    # the coronation, 2 December 1804: a crimson mantle with an ermine cape, and a golden wreath
    'napoleon-crowned': dict(avatar='Business_Male_03', garment='open-robe', hat='laurel', fur=.13, stand=True, boots='#efe8d8',
                             dye={'torso+arm': ('#f3ecdb', dict(keep='skin')), 'thigh+calf': '#f3ecdb'},
                             face=face('french-revolution/napoleon-bonaparte', (.343, .377), (.651, .366), (.506, .7), (.48, .563), tone='#c69576'),
                             materials=dict(cloth='#8c1526', cloth2='#f1e9d6', linen='#f1e9d6', trim='#c99a3e', sash='#c99a3e', fur='#f2eee4', hair='#2c2019', gold='#e0b04c')),
    'pope': dict(avatar='Male_Adult_05', garment='open-robe', hat='skullcap', stand=True, hair=dict(offset=.006), materials=dict(cloth='#efe6cc', cloth2='#f7f3e8', trim='#c39a48', sash='#c39a48', hat='#f4efe2', hat2='#e3dbc6', hair='#4b423a')),
    'josephine': dict(avatar='Female_Adult_07', pinned=True, garment='dress', flare=.2, folds=15, neck='none', stand=True, hat='crown', materials=dict(cloth='#f3ead6', sash='#c99a3e', trim='#c99a3e', gold='#e0b04c')),
    # ── Lincoln ──
    'lincoln': dict(avatar='Business_Male_01', grey=dict(color='#2a201a', brows=.2), garment='frock', shell=True, vest=.066, hat='stovepipe', cravat='bow', beard=dict(style='chin', length=.028, color='#2a201a'), dye={'torso': '#1d1e22', 'thigh+calf': '#26272a'},
                    face=face('lincoln-era/abraham-lincoln', (.449, .38), (.68, .366), (.586, .686), (.649, .529), tone='#b98667'),
                    materials=dict(cloth='#212327', hat='#17181b', hat2='#0c0c0e', linen='#15161a')),
    # his hat lies on the table
    'lincoln-indoors': dict(avatar='Business_Male_01', grey=dict(color='#2a201a', brows=.2), garment='frock', shell=True, vest=.066, cravat='bow', beard=dict(style='chin', length=.028, color='#2a201a'), dye={'torso': '#1d1e22', 'thigh+calf': '#26272a'},
                    face=face('lincoln-era/abraham-lincoln', (.449, .38), (.68, .366), (.586, .686), (.649, .529), tone='#b98667'),
                    materials=dict(cloth='#212327', hair='#221a15', linen='#15161a')),
    'douglass': dict(avatar='Male_Adult_12', garment='frock', shell=True, vest=.066, cravat='bow', beard=dict(style='full', length=.02, color='#231e1c'), hair=dict(material='curls', offset=.021, crimp=.0022, part=.02), age=.35, dye={'torso': '#2b2c33', 'thigh+calf': '#26282d'},
                     materials=dict(cloth='#22252c', linen='#17181c', curls='#211d1b')),
    'grant': dict(avatar='Male_Adult_02', garment='frock', shell=True, stand=True, hat='slouch', beard=dict(style='full', length=.012, color='#5a3a25'), buttons=[-.05, .05], epaulettes='flat', belt=True, boots='#1a1614', bald=True,
                  dye={'thigh+calf': '#3a4a6e'}, materials=dict(cloth='#1f2b4c', trim='#1a2440', hat='#1a1b1f')),
    'lee': dict(avatar='Male_Adult_03', garment='frock', shell=True, stand=True, hat='slouch', beard=dict(style='full', length=.03, color='#dedad2'), buttons=[-.05, .05], epaulettes='flat', belt=True, boots='#1a1614',
                dye={'thigh+calf': '#5f6266'}, materials=dict(cloth='#777b80', trim='#c8a85c', hat='#8f8b7d', hair='#dedad2')),
    # ── First World War ──
    'franz-ferdinand': dict(avatar='Pilot_Male_01', garment='tunic', shell=True, stand=True, cap=.055, hat='plumed', beard=dict(style='handlebar', color='#33261d'), buttons=[0], rows=6, epaulettes=True, sashover=True,
                            dye={'thigh+calf': '#1c1c22'}, boots='#121113', materials=dict(cloth='#86a4c4', trim='#c23a35', sash='#c8a24a', hat='#16171b', plume='#2f6a4c')),
    'kaiser': dict(avatar='Pilot_Male_02', garment='tunic', shell=True, stand=True, cap=.055, hat='pickelhaube', beard=dict(style='handlebar', color='#5d4c3b'), buttons=[-.05, .05], rows=6, epaulettes=True, belt=True,
                   dye={'thigh+calf': '#2e2f33'}, boots='#121113', materials=dict(cloth='#5f6553', trim='#b03a35')),
    'wilson': dict(avatar='Male_Adult_03', garment='labcoat', shell=True, vest=.064, bottom=.1, waist='#24262b', cravat='tie', head=dict(width=.96, length=1.05), glasses='pince-nez', dye={'torso': '#ece9e1', 'thigh+calf': '#2c2d31'}, materials=dict(cloth='#1f2024', linen='#ece9e1', tie='#3a4256')),
    'lojka': dict(avatar='Male_Adult_08', cap=.055, garment='tunic', shell=True, stand=True, belt=True, hat='peaked-cap', boots='#1d1815', beard=dict(style='moustache', color='#4a3424'), dye={'thigh': '#4a5048'}, materials=dict(cloth='#5c6458', trim='#474e44', hat='#4b5348', hat2='#1b1a18', leather='#2b211b')),
    'princip': dict(avatar='Business_Male_01', **suit('#33343b', '#1d1d22'), eyes='#2c1c13', head=dict(width=.93, length=1.05), beard=dict(style='moustache', color='#33251c', density=.75)),
    'sophie': dict(avatar='Female_Adult_09', age=.35, garment='dress', flare=.26, folds=17, stand=True, hat='slouch', materials=dict(cloth='#efe7d8', sash='#b9a27c', hat='#eadfc8', gold='#7a4a56')),
    'sophie-winter': dict(avatar='Female_Adult_09', age=.35, garment='greatcoat', shell=True, belt=True, vest=.05, fur=.05, hat='slouch', skirt=.07, flare=.1, legs=True, stockings='#2c262d', shoes='#1f1a1c', dye={'torso': '#e9e2d4'}, materials=dict(cloth='#4a3a4c', fur='#2c2320', hat='#3a2d3b', gold='#8a7a5a', leather='#3a2d3b')),
    'tisza': dict(avatar='Male_Adult_13', garment='greatcoat', shell=True, vest=.06, belt=False, cravat='bow', glasses='round', head=dict(width=.94, length=1.05), beard=dict(style='full', color='#5d5349', length=.014), dye={'torso': '#d9d2c4', 'thigh+calf': '#232428', 'foot': '#141314'}, materials=dict(cloth='#23252b', linen='#1b1c20')),
    # ── Second World War ──
    'rathbone': dict(avatar='Female_Adult_02', pinned=True, garment='greatcoat', shell=True, belt=False, vest=.05, grey='#c9c4ba', age=.9, hat='slouch', skirt=.24, legs=True, stockings='#4a4341', shoes='#1b1a1c', dye={'torso': '#d9d4c8'}, materials=dict(cloth='#25262c', hat='#1e1f24', gold='#3a3a42')),
    'churchill': dict(avatar='Business_Male_07', garment='labcoat', shell=True, vest=.064, waist='#1d1e24', hat='homburg', cravat='bowtie', bottom=.12, dye={'torso': '#e9e6dc', 'thigh+calf': '#2a2a30'},
                      materials=dict(cloth='#1f2026', hat='#151517', hat2='#26262b', linen='#e9e6dc', tie='#23325a')),
    'roosevelt': dict(avatar='Male_Adult_03', garment='labcoat', shell=True, vest=.064, bottom=.1, waist='#2b3040', cravat='bowtie', head=dict(width=1.03, jaw=1.06), glasses='pince-nez', dye={'torso': '#ece9e1', 'thigh+calf': '#2b3040'}, materials=dict(cloth='#2b3040', linen='#ece9e1', tie='#1f2a48')),
    'eisenhower': dict(avatar='Business_Male_04', age=.45, garment='tunic', hat='peaked-cap', **uniform('#5a5638', '#7a6e52'), materials=dict(cloth='#5a5638', hat='#6b6a48', hat2='#4d482f')),
    'montgomery': dict(avatar='Pilot_Male_02', garment='tunic', belt=True, cap=.055, hat='beret', beard=dict(style='moustache', color='#8a7a64'), **uniform('#9c8a62', '#8e7c56'), materials=dict(cloth='#a18d63', hat='#17171a')),
    'rommel': dict(avatar='Male_Adult_13', age=.55, garment='tunic', shell=True, belt=True, pockets=True, bald=True, hat='peaked-cap', epaulettes='flat', buttons=[0], rows=5, boots='#1b1815', dye={'thigh+calf': '#8a7e5a'}, materials=dict(cloth='#8a7f5c', trim='#4c5040', hat='#8a8466', hat2='#4a4636', gold='#b9b3a0', leather='#2b211b')),
    # ── Korea ──
    'rhee': dict(avatar='Business_Male_02', hat='homburg', grey='#d5d0c6', age=.9, **suit('#2a2c30'), materials=dict(hat='#2a2a2e', hat2='#1b1b1e')),
    'kim': dict(avatar='Business_Male_02', garment='tunic', shell=True, pockets=True, hat='peaked-cap', buttons=[0], rows=5, boots='#191614', dye={'thigh+calf': '#4a5240'}, materials=dict(cloth='#55603f', hat='#4a5240', hat2='#9a2a2a', trim='#4a5240')),
    # Truman, 1950: grey hair, round lenses, a pale suit and a bow tie, bareheaded in his office
    'truman': dict(avatar='Male_Adult_03', garment='labcoat', shell=True, vest=.064, bottom=.1, waist=None, cravat='bowtie', head=dict(width=1.02), glasses='round', dye={'torso': '#ece9e1', 'thigh+calf': '#6a717d'}, materials=dict(cloth='#6a717d', linen='#ece9e1', tie='#27345c', rim='#77767a')),
    'macarthur': dict(avatar='Pilot_Male_02', shave=1, cap=.055, hat='crush-cap', glasses='square', **uniform('#a8956c', '#a18e64'), materials=dict(hat='#7a6e52', hat2='#5f553d')),
    'peng': dict(avatar='Business_Male_02', garment='tunic', shell=True, pockets=True, stand=True, hat='forage', buttons=[0], rows=5, puttees='#6f7348', dye={'thigh+calf': '#6f7348'}, materials=dict(cloth='#6f7348', hat='#6a6e46', hat2='#6a6e46')),
    # ── Cold War ──
    'kennedy': dict(avatar='Business_Male_01', grey=dict(color='#5a402e', brows=.6), head=dict(width=1.03, jaw=1.04), **suit('#2b3242')),
    'khrushchev': dict(avatar='Business_Male_07', garment='labcoat', shell=True, vest=.064, bottom=.1, cravat='tie', dye={'torso': ('#e6e1d6', dict(contrast=.4)), 'thigh+calf': '#4a4c4f'}, materials=dict(cloth='#4a4c4f', linen='#ebe7dc', tie='#7a2f35')),
    'castro': dict(avatar='Male_Adult_02', tone='#c4936f', garment='tunic', shell=True, pockets=True, belt=True, hat='kepi', beard=dict(style='full', length=.05, color='#241c17'), bald=True, boots='#191614', dye={'thigh+calf': '#5c6140'}, materials=dict(cloth='#636845', hat='#5c6140', hat2='#5c6140')),
    'reagan': dict(avatar='Business_Male_03', age=1.3, tone='#c98d6e', **suit('#3a2f2a'), head=dict(length=1.02), materials=dict(hair='#3a2820')),
    'gorbachev': dict(avatar='Male_Adult_14', birthmark=True, garment='labcoat', shell=True, vest=.065, bottom=.1, cravat='tie', dye={'torso': ('#e9e6df', dict(contrast=.4)), 'thigh+calf': '#3c3f44'}, materials=dict(cloth='#3c3f44', linen='#eeece6', tie='#6d2f35')),
    'yeltsin': dict(avatar='Male_Adult_03', garment='labcoat', shell=True, vest=.065, bottom=.1, cravat='tie', hair=dict(offset=.009, wave=.001), head=dict(width=1.06, jaw=1.05), dye={'torso': ('#e6e3dc', dict(contrast=.4)), 'thigh+calf': '#474549'}, materials=dict(cloth='#4a474b', linen='#edebe5', tie='#3a3f58', hair='#d9d6cd')),
    # the night of 26 September 1983: a lieutenant colonel of the Air Defence Forces, tunic open over shirt and tie
    'petrov': dict(avatar='Male_Adult_13', age=.25, garment='labcoat', shell=True, vest=.064, bottom=.1, cravat='tie', epaulettes='flat', dye={'torso': '#c3bd97', 'thigh+calf': '#3b3a2e'}, materials=dict(cloth='#4f4c38', shirt='#c3bd97', tie='#33331f', gold='#b8a05a', trim='#4d5134')),
    'stalin': dict(avatar='Male_Adult_03', garment='tunic', shell=True, pockets=True, stand=True, buttons=[0], rows=5, boots='#171412', grey='#8b857b', hair=dict(offset=.009, wave=.001), beard=dict(style='walrus', color='#6f685f'), dye={'thigh+calf': '#8d8b80'}, materials=dict(cloth='#b9b5a6', hair='#837d74')),
    # Min-su in the summer of 1983, sixty years old, with the mail bag he never gave back
    'minsu': dict(avatar='Business_Male_02', garment='waistcoat', shell=True, vest=.06, neckline='band', strip=True, pack=True, grey='#a5a096', age=.75, glasses='square', dye={'torso+arm': '#e9e5da', 'thigh+calf': '#6b665b'}, materials=dict(cloth='#4c7c7d', pack='#7a4e2e', pack2='#8d6038')),
    # aboard B-59, 27 October 1962, in more than forty-five degrees: shirt sleeves, and the captain's white-topped cap
    'hyun': dict(avatar='Business_Male_02', glasses='round', garment='greatcoat', shell=True, vest=.05, belt=True, bottom=.05, cravat='tie', hat='padded-cap', cap=.055, buttons=[0], rows=5, dye={'torso': '#a89d78', 'thigh+calf': '#5d5a42', 'foot': '#3a2a1e'}, materials=dict(cloth='#5f6147', linen='#a89d78', tie='#6b6446', hat='#6a6448', hat2='#4a3f30', fur='#4a3f30', gold='#8f8558', leather='#4a3a28')),
    'arkhipov': dict(avatar='Military_Male_05', cap=.05, strip=True, hat='peaked-cap', garment='tunic', shell=True, belt=True, bottom=.02, neckline='plain', buttons=[0], rows=5, dye={'thigh+calf': ('#262c3a', dict(contrast=0)), 'foot': '#191a1d'}, materials=dict(cloth='#d9d8cd', gold='#c9b26a', leather='#1d1c1c', hat='#262d3d', hat2='#12141a')),
    'savitsky': dict(avatar='Pilot_Male_02', cap=.055, hat='peaked-cap', dye={'torso+arm': ('#aeb6b4', dict(keep='skin', contrast=.45)), 'thigh+calf': '#232836', 'foot': '#191a1d'}, materials=dict(hat='#e6e4da', hat2='#1b1e27')),
    # ── Weimar ──
    'godin': dict(avatar='Pilot_Male_01', garment='tunic', shell=True, belt=True, pockets=True, cap=.055, hat='peaked-cap', epaulettes='flat', buttons=[0], rows=5, boots='#171412', dye={'thigh+calf': '#34493e'}, materials=dict(cloth='#3f5b4d', trim='#2f4439', hat='#34493e', hat2='#222f28', gold='#b9b3a0', leather='#2b211b')),
    # Min-su in the war, and his younger sister in the winter of Hungnam
    'minsu-young': dict(avatar='Business_Male_02', garment='tunic', shell=True, belt=True, pockets=True, pack=True, hat='peaked-cap', cap=.055, glasses='round', buttons=[0], rows=5, dye={'thigh+calf': '#3f4a45', 'foot': '#2a231d'}, materials=dict(cloth='#4b5d56', trim='#36443f', hat='#3b4a45', hat2='#1d2220', gold='#b9a878', leather='#3a2a1e', pack='#7a4e2e', pack2='#8d6038')),
    'suni': dict(avatar='Female_Adult_03', garment='hanbok', folds=15, materials=dict(cloth='#3d4a5e', cloth2='#8f7a62', sash='#a34a42', linen='#ece6d8', hair='#1a1715')),
    'larue': dict(avatar='Business_Male_04', garment='greatcoat', shell=True, belt=False, vest=.055, hat='peaked-cap', cap=.05, cravat='tie', buttons=[-.085, .085], dye={'torso': '#dcd9d0', 'thigh+calf': '#1f242e'}, materials=dict(cloth='#232a38', hat='#1f2531', hat2='#121620', linen='#dcd9d0', tie='#15181f', gold='#c2a558')),
    # the tunnel under the Bernauer Strasse, and the bridge in the Bornholmer Strasse
    'digger': dict(avatar='Male_Adult_07', garment='labcoat', shell=True, vest=.05, bottom=.02, dye={'torso': ('#8a9096', dict(contrast=.4)), 'thigh+calf': '#5a5344', 'foot': '#4a3f31'}, materials=dict(cloth='#5c6470', hair='#4a3524')),
    'jaeger': dict(avatar='Business_Male_01', garment='labcoat', shell=True, vest=.058, bottom=.1, cravat='tie', epaulettes='flat', hat='peaked-cap', cap=.05, grey=dict(color='#8d877c', loose=True), age=.5, dye={'torso': '#c9c8bc', 'thigh+calf': '#5b6158'}, materials=dict(cloth='#666d62', linen='#c9c8bc', tie='#2b2d2a', hat='#666d62', hat2='#3a3f3a', gold='#a9a48e')),
    # the printing house of the Muenchener Post
    'kruse': dict(avatar='Male_Adult_13', garment='labcoat', shell=True, vest=.058, bottom=.1, cravat='tie', epaulettes='flat', hat='peaked-cap', cap=.05, dye={'torso': '#c9c8bc', 'thigh+calf': '#5b6158'}, materials=dict(hair='#4b3a28', cloth='#666d62', linen='#c9c8bc', tie='#2b2d2a', hat='#666d62', hat2='#3a3f3a', gold='#a9a48e')),
    'toni': dict(avatar='Male_Adult_13', garment='waistcoat', shell=True, vest=.08, apron=True, beard=dict(style='moustache', color='#4a3828'), dye={'torso+arm': ('#d9d5c8', dict(keep='skin')), 'thigh+calf': '#3d3a35'}, materials=dict(cloth='#4a463f', cloth2='#5c6672')),
    'goldschagg': dict(avatar='Business_Male_07', garment='labcoat', shell=True, vest=.066, bottom=.08, waist='#4a463e', cravat='tie', glasses='round', dye={'torso': '#ece8dc', 'thigh+calf': '#3f3c37'}, materials=dict(cloth='#56514a', linen='#ece8dc', tie='#6d2f2a')),
    'sergeant': dict(avatar='Business_Male_06', garment='tunic', shell=True, belt=True, pockets=True, hat='peaked-cap', epaulettes='flat', buttons=[0], rows=5, boots='#171412', beard=dict(style='moustache', color='#5a432f'), dye={'thigh+calf': '#34493e'}, materials=dict(cloth='#46624f', trim='#2f4439', hat='#34493e', hat2='#222f28', gold='#b9b3a0', leather='#2b211b')),
    'pensioner': dict(avatar='Male_Adult_03', garment='greatcoat', shell=True, vest=.06, belt=False, hat='homburg', beard=dict(style='moustache', color='#a39c90'), dye={'torso': '#5a4a3c', 'thigh+calf': '#3a3632'}, age=.7, held=['staff'], materials=dict(cloth='#57504a', hat='#2c2a28', hat2='#1c1b1a')),
    'neithardt': dict(avatar='Male_Adult_14', garment='robe', front='placket', beard=dict(style='goatee', color='#8f887c'), sash=False, cravat=True, materials=dict(cloth='#17181b', trim='#0f1012', linen='#e9e4d6', sash='#17181b')),
    'reporter': dict(avatar='Business_Male_06', glasses='round', garment='labcoat', shell=True, vest=.06, hat='fedora', cravat='tie', dye={'torso': '#d9d2c2', 'thigh+calf': '#3d3329'}, held=['book'], materials=dict(cloth='#5a4a3a', hat='#4a3d30', hat2='#2b231b', linen='#d9d2c2', tie='#5a2f2c')),
    'layjudge': dict(avatar='Business_Male_04', garment='labcoat', shell=True, vest=.064, bottom=.1, waist='#2f3136', cravat='tie', dye={'torso': '#ece9e1', 'thigh+calf': '#2f3136'}, materials=dict(cloth='#2f3136', linen='#ece9e1', tie='#23252b')),
    'hindenburg': dict(avatar='Male_Adult_03', garment='frock', shell=True, vest=.066, cravat='bow', head=dict(width=1.09, jaw=1.12), beard=dict(style='handlebar', color='#d9d5cc'), grey='#cfcac0', age=.8, dye={'torso': '#2b2c30', 'thigh+calf': '#2a2b2e'}, materials=dict(cloth='#26282c', linen='#e9e5da')),
    'papen': dict(avatar='Business_Male_06', garment='labcoat', shell=True, vest=.064, bottom=.1, waist='#3a3733', cravat='tie', grey='#8f887c', age=.5, head=dict(width=.94, length=1.05), beard=dict(style='moustache', color='#5d554b'), dye={'torso': '#ece9e1', 'thigh+calf': '#4a4640'}, materials=dict(cloth='#33302d', linen='#ece9e1', tie='#4a4a52')),
    'schleicher': dict(avatar='Pilot_Male_02', shave=1, garment='tunic', shell=True, belt=True, pockets=True, cap=.055, hat='peaked-cap', epaulettes='flat', buttons=[0], rows=5, boots='#171412', dye={'thigh+calf': '#55594a'}, materials=dict(cloth='#62664f', trim='#33402f', hat='#5d6150', hat2='#33402f', gold='#b9b3a0', leather='#2b211b')),
    'stresemann': dict(avatar='Business_Male_04', garment='labcoat', shell=True, vest=.064, bottom=.1, waist='#7f828a', beard=dict(style='moustache', color='#8d857b'), cravat='tie', dye={'torso': '#ece9e1', 'thigh+calf': '#4a4c52'}, materials=dict(cloth='#212226', linen='#ece9e1', tie='#5f626b')),
    'goebbels': dict(avatar='Business_Male_06', garment='greatcoat', shell=True, vest=.06, belt=False, cravat='tie', dye={'torso': '#e6e2d8', 'thigh+calf': '#2e2b28'}, materials=dict(cloth='#4a443c', linen='#e6e2d8', tie='#2a2a30')),
    'stauffenberg': dict(avatar='Pilot_Male_01', garment='tunic', shell=True, belt=True, pockets=True, cap=.055, hat='peaked-cap', epaulettes='flat', buttons=[0], rows=5, boots='#171412', eyepatch=True, dye={'thigh+calf': '#55594a'}, materials=dict(cloth='#686c55', trim='#33402f', hat='#5d6150', hat2='#33402f', gold='#b9b3a0', leather='#2b211b')),
    'haeften': dict(avatar='Business_Male_03', garment='tunic', shell=True, belt=True, pockets=True, cap=.055, hat='peaked-cap', epaulettes='flat', buttons=[0], rows=5, boots='#171412', dye={'thigh+calf': '#55594a'}, materials=dict(cloth='#686c55', trim='#33402f', hat='#5d6150', hat2='#33402f', gold='#b9b3a0', leather='#2b211b')),
    'fellgiebel': dict(avatar='Business_Male_04', garment='tunic', shell=True, belt=True, pockets=True, hat='peaked-cap', epaulettes='flat', buttons=[0], rows=5, boots='#171412', glasses='round', dye={'thigh+calf': '#55594a'}, materials=dict(cloth='#5c604b', trim='#33402f', hat='#5d6150', hat2='#33402f', gold='#b9b3a0', leather='#2b211b')),
    # Georg Elser, carpenter, thirty-six years old in the autumn of 1939
    'elser': dict(avatar='Male_Adult_07', garment='labcoat', shell=True, vest=.055, belt=False, hair=dict(offset=.011, wave=.003), head=dict(width=.95, length=1.04), dye={'torso': ('#8c8573', dict(contrast=.3)), 'thigh+calf': '#3c3832', 'foot': '#2a211b'}, materials=dict(cloth='#4b4a42', hair='#2c211a')),
    # ── Russia ──
    # The south and Siberia, 1826: no portraits are used, only dress, age and build
    'muravyov': dict(avatar='Business_Male_01', garment='tailcoat', shell=True, stand=True, cuffs=True, epaulettes=True, buttons=[-.05, .05], boots='#141210', beard=dict(color='#2f231b', style='whiskers'), dye={'thigh+calf': '#5b5f58'}, materials=dict(cloth='#2c4a3c', trim='#a8302f', gold='#c79a4a')),
    'priest-1825': dict(avatar='Male_Adult_02', garment='open-robe', hat='skullcap', beard=dict(color='#4a3426', style='full', length=.05), materials=dict(cloth='#26242c', cloth2='#312e38', trim='#c39a48', sash='#c39a48', hat='#2b2536', hat2='#2b2536')),
    'trubetskaya': dict(avatar='Female_Adult_07', garment='greatcoat', shell=True, belt=True, vest=.05, fur=.05, skirt=.07, flare=.1, legs=True, stockings='#2c262d', shoes='#1f1a1c', dye={'torso': '#d9cfc0'}, materials=dict(cloth='#4b3540', fur='#4a372b', gold='#8a7a5a', leather='#33262c')),
    'zeidler': dict(avatar='Business_Male_07', garment='tailcoat', shell=True, stand=True, cuffs=True, epaulettes=True, buttons=[-.05, .05], boots='#141210', grey='#b9b4a8', beard=dict(color='#b9b4a8', style='whiskers'), dye={'thigh+calf': '#e6e0d2'}, materials=dict(cloth='#2c4a3c', trim='#a8302f', gold='#c79a4a')),
    # Nicholas I in December 1825, aged twenty-nine: the dark green of the Guards, red facings, clean-shaven
    'nicholas': dict(avatar='Business_Male_03', garment='tailcoat', shell=True, stand=True, cuffs=True, epaulettes=True, buttons=[-.05, .05], boots='#141210', head=dict(width=.98, length=1.04),
                     dye={'thigh+calf': '#e6e0d2'}, materials=dict(cloth='#1f3a2c', trim='#a8302f', gold='#d0a650')),
    'lenin': dict(avatar='Male_Adult_14', garment='labcoat', shell=True, vest=.07, cravat='tie', beard=dict(style='goatee', length=.02, color='#6a3f26'), waist='#343a40', dye={'torso': '#e4dfd2', 'thigh+calf': '#30363a'}, materials=dict(cloth='#30353b', linen='#e4dfd2', tie='#33405c')),
    # the night of 6 November 1917: shaved, under a wig and a worker's cap, in a coat that is not his. The bandage round the cheek is put on in the scene
    'lenin-hidden': dict(avatar='Male_Adult_14', garment='labcoat', shell=True, vest=.06, belt=False, hat='flatcap', hair=dict(offset=.014, wave=.004), waist='#4a443c', boots='#1d1815', dye={'torso': '#7a705c', 'thigh+calf': '#3a3631'}, materials=dict(cloth='#4a4237', hat='#3b352e', hat2='#1c1a18', hair='#4a3a2a')),
    # ── Pandemic ──
    'linmei': dict(avatar='Medical_Female_01', garment='labcoat', shell=True, vest=.06, cravat=None, neckline='plain', buttons=[], dye={'torso': '#7fb0bd', 'thigh+calf': '#3c4654'}, materials=dict(cloth='#eceeec', gold='#dfe2e1', dark='#cfd3d2')),
    'chen': dict(avatar='Business_Female_03', garment='tunic', shell=True, belt=False, neckline='plain', bottom=.12, buttons=[-.04], rows=5, dye={'thigh+calf': '#dfe7ea'}, materials=dict(cloth='#b9d3dd', gold='#eef2f2', shirt='#b9d3dd')),
    'zhao': dict(avatar='Business_Male_02', age=.5, **suit('#2b2f36')),
    'pm': dict(avatar='Male_Adult_03', garment='labcoat', shell=True, vest=.064, bottom=.1, waist=None, cravat='tie', head=dict(width=1.03, length=.98), dye={'torso': '#eef0f2', 'thigh+calf': '#1a2238'}, materials=dict(cloth='#1f2a44', linen='#eef0f2', tie='#5a2430')),
    'rossi': dict(avatar='Female_Adult_08', dye={'torso+arm': ('#3f6fa8', dict(keep='skin', contrast=.08)), 'thigh+calf': ('#3a669b', dict(contrast=.35))}),
    'marco': dict(avatar='Male_Adult_02', dye={'torso+arm': '#7a3a36'}),
    # Marco in his last week, in a hospital shirt under the covers; his daughter, in the cafe's colour and then in a borrowed gown
    'marco-abed': dict(avatar='Male_Adult_02', dye={'torso+arm': ('#c9d8d6', dict(contrast=.2)), 'thigh+calf': '#c4d2d0'}),
    'anna': dict(avatar='Female_Adult_07', dye={'torso+arm': ('#7a3a36', dict(keep='skin'))}),
    'anna-gown': dict(avatar='Female_Adult_07', pinned=True, stockings='#cf9f86', shoes='#dfe6e6', garment='dress', flare=.1, hem=.16, neck='none', stand=True, dye={'arm': '#a9cbc8'}, materials=dict(cloth='#a9cbc8', sash='#8fb3b0', trim='#a9cbc8')),
    'nkosi': dict(avatar='Business_Male_05', **suit('#3d5560', '#2c3a42'), glasses='square'),
    'whitman': dict(avatar='Business_Female_01', dye={'torso+arm': ('#5a2f45', dict(keep='light'))}),
    # ── Artificial intelligence ──
    # a researcher of forty in a blazer; the other Chinese women of this story have their hair up
    'maya': dict(avatar='Business_Female_03', head=dict(width=.97, jaw=.96), dye={'torso+arm': ('#2f5d62', dict(keep='light', contrast=.8)), 'thigh+calf': ('#23292f', dict(contrast=.5))}),
    'samir': dict(avatar='Male_Adult_07'),
    'hale': dict(avatar='Business_Male_04', **uniform('#23262c')),
    'rosa': dict(avatar='Female_Adult_09'),
    # both of them in a town under snow
    'maya-coat': dict(avatar='Business_Female_03', head=dict(width=.97, jaw=.96), garment='greatcoat', shell=True, belt=False, stand=True, bottom=.34, buttons=[.03], rows=4, sleeve=.012, dye={'thigh+calf': ('#23292f', dict(contrast=.5))}, materials=dict(cloth='#4b525c', leather='#23262b', gold='#20242a')),
    'rosa-coat': dict(avatar='Female_Adult_09', garment='greatcoat', shell=True, belt=False, stand=True, bottom=.2, buttons=[0], rows=5, sleeve=.012, materials=dict(cloth='#a4482a', gold='#d8c7a2')),
    'whitlock': dict(avatar='Security_Male_01', cap=.05, strip='cap', hat='peaked-cap', **uniform('#343c29'), boots='#1a1614', materials=dict(hat='#3a4430', hat2='#15170f')),
    'ada': dict(avatar='Female_Adult_07', pinned=True, garment='dress', flare=.3, folds=17, face=face('ai-revolution/ada-lovelace', (.36, .386), (.629, .377), (.529, .691), (.586, .543), tone='#c98f76', strength=.6),
                materials=dict(cloth='#4a3a62', trim='#c9b26a', sash='#2f2540')),
    'turing': dict(avatar='Business_Male_01', head=dict(width=.97, length=1.03), **suit('#4a4236', '#3a352c')),
    # ── Year 2100 and after ──
    'steward': dict(avatar='Medical_Female_03', strip=True, bald=True, garment='tunic', shell=True, stand=True, hem=.0, dye={'thigh+calf': '#c9d2da'}, belt=True, materials=dict(cloth='#e6ebef', trim='#ffc94a', leather='#ffc94a', gold='#7fe0ff')),
    'okafor': dict(avatar='Business_Male_05', **suit('#2f5d8a', '#25384f')),
    'raskin': dict(avatar='Security_Male_01', cap=.05, strip='cap', hat='peaked-cap', **uniform('#383e45'), boots='#15161a', materials=dict(hat='#3a414a', hat2='#121316')),
    'tanaka': dict(avatar='Female_Adult_03', garment='labcoat', shell=True, vest=.06, neckline='plain', dye={'torso': '#39424e', 'thigh+calf': '#2b3038'}, materials=dict(cloth='#e6ecf0', trim='#7fb8d8', dark='#9fb0ba')),
    'ngozi': dict(avatar='Business_Female_01', stockings='#6b4630', shoes='#8a5a34', bald=True, garment='dress', flare=.14, folds=9, hem=.12, hat='headwrap', neck='none', materials=dict(cloth='#b4532f', sash='#e0a53a', hat='#d9892f', hat2='#7a2f3a')),
    'bayo': dict(avatar='Construction_Male_03', strip='cap', hat='hardhood', **uniform('#c98f2e'), materials=dict(hat='#efe9dc')),
    'ife': dict(avatar='Business_Female_01', garment='tunic', shell=True, stand=True, belt=True, dye={'thigh+calf': '#24435a'}, materials=dict(cloth='#2f6b86', trim='#e0a53a', leather='#7a2f3a')),
    # ── The other side of the border, and a lane in Hankou ──
    'ines': dict(avatar='Female_Adult_14', garment='labcoat', shell=True, vest=.062, bottom=.08, neckline='plain', buttons=[], dye={'torso': '#8fb3a8', 'thigh+calf': '#4a5a5c'}, age=.35, materials=dict(cloth='#7a4a3c', dark='#5f382d')),
    'linmei-coat': dict(avatar='Medical_Female_01', garment='greatcoat', shell=True, belt=False, buttons=[.03], rows=4, sleeve=.012, dye={'thigh+calf': '#2b2f36'}, materials=dict(cloth='#2f5a63', gold='#1f2a2e')),
    'wu': dict(avatar='Female_Adult_11', garment='greatcoat', shell=True, belt=False, buttons=[.02], rows=5, sleeve=.014, dye={'thigh+calf': '#2f3036'}, grey='#8f8a86', age=.9, materials=dict(cloth='#7a3a30', gold='#2b2320')),
    'luo': dict(avatar='Male_Adult_10', tone='#cf9a6c', garment='labcoat', shell=True, vest=.05, bottom=.1, neckline='plain', buttons=[], dye={'torso': '#5a6a74', 'thigh+calf': '#33373d'}, grey='#6f6b68', age=.6, materials=dict(cloth='#e6e4dc', dark='#c9c6bc')),
    'yong': dict(avatar='Business_Male_02', garment='greatcoat', shell=True, belt=False, bottom=.04, buttons=[.008], rows=5, sleeve=.014, dye={'thigh+calf': '#2c3440'}, materials=dict(cloth='#2f558a', gold='#c9ccd0')),
    'lin': dict(avatar='Business_Male_02', garment='tunic', shell=True, stand=True, belt=True, dye={'thigh+calf': '#5a3a2c'}, materials=dict(cloth='#a8563a', trim='#ffcf8a', leather='#3a2a22')),
    'tomas': dict(avatar='Construction_Male_06', strip='cap', hat='hardhood', **uniform('#7d6a55'), materials=dict(hat='#c9b48c')),
    'admiral': dict(avatar='Pilot_Male_02', shave=1, cap=.055, hat='peaked-cap', garment='tunic', epaulettes='flat', **uniform('#dfe6ec'), materials=dict(cloth='#dfe6ec', trim='#5ab0ff', hat='#dfe6ec', hat2='#1d2836')),
    'aura': dict(avatar='Female_Adult_14', garment='tunic', shell=True, stand=True, dye={'thigh+calf': '#b9cbdc'}, belt=True, materials=dict(cloth='#d8e6f2', trim='#64c8ff', leather='#64c8ff')),
    'echo': dict(avatar='Business_Male_05', garment='tunic', shell=True, stand=True, belt=True, dye={'thigh+calf': '#9fb0c6'}, materials=dict(cloth='#b9c6d8', trim='#e8c35a', leather='#e8c35a')),
    'captain': dict(avatar='Business_Female_01', garment='tunic', shell=True, stand=True, belt=True, epaulettes='flat', dye={'thigh+calf': '#25384f'}, materials=dict(cloth='#2f5d8a', trim='#e8c35a', leather='#25384f')),
    'envoy': dict(avatar='Female_Adult_14', garment='robe', front='placket', bald=True, stand=True, sash=True, head=dict(length=1.08, jaw=.88),
                  dye={'head': ('#8d7fd6', dict(part='head', contrast=.95)), 'hand': '#8d7fd6'}, materials=dict(cloth='#3a2a6a', trim='#c8a8ff', sash='#c8a8ff')),
    'delegate': dict(avatar='Male_Adult_14', garment='open-robe', bald=True, head=dict(width=1.05, length=1.05),
                     dye={'head': ('#4fae9f', dict(part='head', contrast=.95)), 'hand': '#4fae9f'}, materials=dict(cloth='#1f6a6a', cloth2='#0f3f46', trim='#8af0d8', sash='#8af0d8')),
    'ulugh-boy': dict(avatar='Male_Child_01', eyes='#4a2c1b', grey=dict(color='#1f1814', brows=.9), bald=True, garment='robe', dye={'foot': '#5b3a26'}, tone='#b98a62', hat='turban', materials=dict(cloth='#453564', trim='#e1b774', sash='#8b3235', hat='#efe8d6', hat2='#674478')),
    # ── The local each episode opens with ──
    'local-samarkand-day': dict(avatar='Male_Adult_05', garment='open-robe', hat='turban', beard=dict(color='#47332a', style='full', length=.05),
                                materials=dict(cloth='#164648', cloth2='#d9cba4', trim='#d6a467', sash='#7a4a2a', hat='#efe2c5', hat2='#27695c')),
    'local-philadelphia': dict(avatar='Male_Adult_13', garment='waistcoat', shell=True, vest=.09, glasses='oval', apron=True, stockings='#e2dbcb', dye={'torso+arm': ('#e6dfd0', dict(keep='skin', contrast=0)), 'thigh': '#6b5a43'}, bald=True, hair=dict(length=.06),
                               materials=dict(cloth='#234757', cloth2='#cdbf9f', hair='#635248')),
    'local-paris-1789': dict(avatar='Male_Adult_02', garment='waistcoat', shell=True, vest=.09, apron=True, hat='beret', beard=dict(color='#462b1c', style='moustache'), stockings='#d9d2c0', dye={'torso+arm': ('#e6dfd0', dict(keep='skin')), 'thigh': '#5c5348'},
                             materials=dict(cloth='#7d392d', cloth2='#efe9dc', hat='#efe9dc')),
    'local-senate-1825': dict(avatar='Business_Male_01', garment='frock', cravat='bow', shell=True, vest=.07, beard=dict(color='#44271e', style='whiskers'), dye={'torso': '#b7a888', 'thigh+calf': '#5a5148'},
                              materials=dict(cloth='#406a5b', linen='#efe8da')),
    'local-springfield': dict(avatar='Business_Male_05', garment='waistcoat', shell=True, vest=.08, cravat='bow', beard=dict(color='#221919', style='chin'), dye={'torso+arm': ('#e6e0d2', {}), 'thigh+calf': '#4a463f'},
                              materials=dict(cloth='#475659', linen='#2a2a30')),
    'local-petrograd-1917': dict(avatar='Male_Adult_02', garment='labcoat', shell=True, vest=.05, hat='flatcap', beard=dict(color='#69462e', style='moustache'), boots='#1d1815', dye={'torso': '#7a6a55', 'thigh+calf': '#3d3a35'},
                                 materials=dict(cloth='#6f4c33', hat='#3f372f')),
    'local-sarajevo-1914': dict(avatar='Construction_Male_05', strip=True, bald=True, garment='tunic', shell=True, stand=True, hat='kepi', beard=dict(color='#5b4433', style='walrus'), buttons=[-.05, .05], dye={'thigh+calf': '#3a3230'},
                                materials=dict(cloth='#885044', trim='#c8a24a', hat='#5a342d', hat2='#1c1a1a')),
    'local-munich-1923': dict(avatar='Male_Adult_13', garment='waistcoat', shell=True, vest=.08, glasses='round', apron=True, dye={'torso+arm': ('#dcd6c8', dict(keep='skin', contrast=0)), 'thigh+calf': '#45413c'}, bald=True, hair=dict(),
                              materials=dict(cloth='#61625a', cloth2='#4a5560', hair='#7d7464')),
    'local-london-1940': dict(avatar='Business_Male_06', glasses='round', garment='waistcoat', shell=True, vest=.08, cravat='bow', dye={'torso+arm': ('#d9dde0', {}), 'thigh+calf': '#3d4650'}, materials=dict(cloth='#486979', linen='#6a2a2a')),
    'local-seoul-1945': dict(avatar='Business_Male_02', garment='labcoat', shell=True, vest=.06, dye={'torso': '#e2dccd', 'thigh+calf': '#4a4e52'}, materials=dict(cloth='#387577', hair='#201b1a')),
    'local-berlin-1948': dict(avatar='Male_Adult_14', garment='waistcoat', shell=True, vest=.08, apron=True, hat='flatcap', dye={'torso+arm': ('#e6e0d2', dict(keep='skin')), 'thigh+calf': '#45413c'}, materials=dict(cloth='#88584a', cloth2='#efe9dc', hat='#6a5a4a')),
    # Karl again, as the years pass: a man of fifty when the Wall goes up, an old one when the two leaders meet in Iceland
    'karl-1962': dict(avatar='Male_Adult_14', age=.5, grey='#9a9184', garment='waistcoat', shell=True, vest=.08, apron=True, hat='flatcap', dye={'torso+arm': ('#dfe1dd', dict(keep='skin')), 'thigh+calf': '#45413c'}, materials=dict(cloth='#6d5348', cloth2='#efe9dc', hat='#5d564c')),
    'karl-1986': dict(avatar='Male_Adult_14', age=1.0, grey='#d6d2c9', glasses='square', garment='labcoat', shell=True, vest=.07, bottom=.1, apron=True, dye={'torso': ('#c9d2d6', dict(contrast=.3)), 'thigh+calf': '#56524b'}, materials=dict(cloth='#7d6a55', cloth2='#efe9dc', shirt='#c9d2d6')),
    'local-union-square-1991': dict(avatar='Male_Adult_14', garment='labcoat', shell=True, vest=.06, glasses='square', dye={'torso': '#8a7a66', 'thigh+calf': '#3c4048'}, materials=dict(cloth='#5d7087')),
    'local-covid-hospital': dict(avatar='Female_Adult_03', garment='tunic', shell=True, belt=False, neckline='plain', bottom=.12, dye={'thigh+calf': '#2c6b72'}, materials=dict(cloth='#347d85', shirt='#347d85')),
    'local-ai-campus': dict(avatar='Male_Adult_12', glasses='square', dye={'torso+arm': ('#46607a', dict(keep='skin'))}),
    'local-earth-2100': dict(avatar='Male_Adult_12', garment='tunic', shell=True, stand=True, belt=True, dye={'thigh+calf': '#2d4a50'}, materials=dict(cloth='#20828c', trim='#ffcf8a', leather='#3a2a22')),
    'isaac-family': dict(avatar='Business_Female_01', garment='dress', flare=.3, folds=15, apron=True, hat='bonnet', materials=dict(cloth='#724358', cloth2='#ede7da', sash='#ede7da', hat='#dac49a', hat2='#dac49a')),
    # ── The player's own courier in the Timur streets ──
    'witness': dict(avatar='Male_Adult_15', garment='robe', hat='skullcap', pack=True, beard=dict(color='#2a1f18', style='full', density=.8), materials=dict(cloth='#2f6a63', trim='#d9a441', sash='#7d2a2a', hat='#7d2a2a', hat2='#d9a441', pack='#814e31', pack2='#b07648')),
    # ── The player's own traveller in the other walkable streets ──
    'witness-senate-1825': dict(avatar='Male_Adult_13', garment='greatcoat', shell=True, vest=.06, cravat=True, hat='tophat', boots='#241c16', dye={'torso': '#8f8468', 'thigh': '#5d5243'}, beard=dict(color='#5a3c26', style='whiskers'), materials=dict(cloth='#406a5b', linen='#efe8da', hat='#1d1c1e')),
    'courier-1825': dict(avatar='Business_Male_06', garment='greatcoat', shell=True, vest=.06, cravat=True, hat='slouch', pack=True, boots='#241c16', dye={'torso': '#8d3b33', 'thigh': '#4a443c'}, materials=dict(cloth='#3a4a68', linen='#efe8da', hat='#3b2c21', hat2='#8d3b33', pack='#6b4a30')),
    'witness-philadelphia': dict(avatar='Male_Adult_13', garment='tailcoat', shell=True, vest=.07, cuffs=True, cravat=True, hat='tricorne', pack=True, stockings='#e2dbcb', dye={'torso': '#cbb994', 'thigh': '#5d5243'}, materials=dict(cloth='#2f4d6b', trim='#dbb574', hat='#1d1c1e', pack='#6b4a30', pack2='#3a2a1e')),
    'witness-paris-1789': dict(avatar='Male_Adult_02', garment='frock', shell=True, vest=.08, cravat=True, hat='slouch', pack=True, stockings='#d9d2c0', dye={'torso': '#c9b98f', 'thigh': '#4e463d'}, materials=dict(cloth='#7a3d30', linen='#efe8da', hat='#2f2722', pack='#6b4a30', pack2='#3a2a1e')),
    'witness-springfield': dict(avatar='Military_Male_05', cap=.05, strip=True, bald=True, garment='frock', shell=True, vest=.08, cravat='bow', hat='slouch', pack=True, dye={'torso': '#a5875a', 'thigh+calf': '#3d3a38'}, materials=dict(cloth='#574638', linen='#2a2a30', hat='#3a2f26', pack='#7a5434', pack2='#3a2a1e')),
    'witness-sarajevo-1914': dict(avatar='Medical_Male_01', garment='frock', shell=True, vest=.07, cravat='bow', hat='homburg', dye={'torso': '#b8a888', 'thigh+calf': '#4b4237'}, held=['book'], materials=dict(cloth='#5f5340', linen='#7a2a2a', hat='#3d3529', hat2='#1c1b1a')),
    'witness-london-1940': dict(avatar='Female_Adult_09', garment='greatcoat', shell=True, vest=.04, hat='cloche', legs=True, stockings='#97765f', shoes='#2b211b', dye={'torso': '#d9d2c4'}, materials=dict(cloth='#38536f', hat='#28394c', hat2='#a9803f')),
    'witness-seoul-1945': dict(avatar='Business_Male_02', garment='greatcoat', shell=True, vest=.06, belt=False, hat='fedora', dye={'torso': '#e2dccd', 'thigh+calf': '#3d3a35'}, materials=dict(cloth='#6b5f48', hat='#4a3f30', hat2='#231d17')),
    'witness-berlin-1948': dict(avatar='Male_Adult_14', garment='tunic', shell=True, belt=True, hat='peaked-cap', cap=.055, dye={'thigh+calf': '#8a7d5e'}, materials=dict(cloth='#5a5f42', hat='#5a5f42', hat2='#3a2a1e')),
    'witness-berlin-1914': dict(avatar='Male_Adult_06', garment='frock', shell=True, vest=.07, cravat='bow', hat='homburg', beard=dict(color='#5b4230', style='handlebar'), dye={'torso': '#b8a888', 'thigh+calf': '#4a4b50'}, held=['book'], materials=dict(cloth='#4a5568', linen='#6a2a2a', hat='#2f3238', hat2='#1c1b1a')),
    'witness-marne-1914': dict(avatar='Male_Adult_13', garment='tunic', shell=True, belt=True, stand=True, hat='peaked-cap', cap=.055, boots='#241c16', dye={'thigh': '#6d7466'}, beard=dict(color='#6a4a2c', style='moustache'), pack=True, materials=dict(cloth='#727968', trim='#8f2f2a', hat='#727968', hat2='#1c1a18', pack='#6b4a30', pack2='#3a2a1e')),
    'witness-western-front': dict(avatar='Pilot_Male_01', cap=.055, garment='greatcoat', shell=True, belt=True, hat='stahlhelm', boots='#241c16', dye={'thigh': '#6d7466'}, pack=True, materials=dict(cloth='#686f60', hat='#5a6156', pack='#6b4a30', pack2='#3a2a1e')),
    'witness-midway-1942': dict(avatar='Male_Adult_14', garment='labcoat', shell=True, belt=True, hat='peaked-cap', cap=.055, dye={'torso': '#c9b98f', 'thigh+calf': '#b6a57c'}, materials=dict(cloth='#7a5236', hat='#c9b98f', hat2='#1c1a18')),
    'witness-southwick-1944': dict(avatar='Female_Adult_09', garment='greatcoat', shell=True, vest=.05, belt=True, hat='peaked-cap', cap=.05, cravat='tie', legs=True, stockings='#97806c', shoes='#1f1b1a', dye={'torso': '#dfe3e6'}, materials=dict(cloth='#4c5f7d', hat='#4c5f7d', hat2='#1c1f26', tie='#23262e')),
    'witness-white-house-1962': dict(avatar='Business_Male_05', glasses='square', held=['book'], dye={'torso': ('#30343c', dict(keep='light')), 'arm+thigh+calf': '#30343c'}),
    'witness-reykjavik-1986': dict(avatar='Business_Female_01', garment='greatcoat', shell=True, vest=.06, belt=True, held=['book'], materials=dict(cloth='#a5483a')),
    'witness-petrograd-1917': dict(avatar='Male_Adult_13', garment='labcoat', shell=True, vest=.05, belt=True, hat='flatcap', boots='#1d1815', beard=dict(color='#3a2a1e', style='moustache'), dye={'torso': '#8a7a5e', 'thigh': '#3b3a36'}, held=['book'], materials=dict(cloth='#3f3229', hat='#4a4238', hat2='#1c1a18')),
    'witness-union-square-1991': dict(avatar='Business_Male_02', garment='greatcoat', shell=True, vest=.07, belt=False, held=['book'], dye={'thigh+calf': '#3c4048'}, materials=dict(cloth='#9a8a6c')),
    'witness-sudeten-1938': dict(avatar='Medical_Male_01', cap=.05, garment='tunic', shell=True, belt=True, stand=True, hat='adrian', boots='#241c16', dye={'thigh': '#6d7650'}, pack=True, materials=dict(cloth='#6f7b52', trim='#8f3b32', hat='#66704a', helmet='#66704a', strap='#5a4430', pack='#6b4a30', pack2='#3a2a1e', leather='#2b211b')),
    'witness-gettysburg': dict(avatar='Male_Adult_02', garment='tunic', shell=True, belt=True, stand=True, hat='kepi', boots='#241c16', buttons=[0], dye={'thigh': '#7f9ab8', 'calf': '#7f9ab8'}, pack=True, materials=dict(cloth='#2c3d5c', trim='#d9b45a', hat='#2c3d5c', hat2='#1c1a18', pack='#5a4030', pack2='#2a1e16')),
}

# Crowds and soldiers. A white or pale cloth takes the colour each figure is given in the scene.
CROWD = {
    'timurid-man': dict(avatar='Male_Adult_15', garment='robe', hat='turban', materials=dict(cloth='#e8e2d6', trim='#b98d45', sash='#7a5a33', hat='#ece4d2', hat2='#7d2a2a')),
    'timurid-elder': dict(avatar='Male_Adult_05', tone='#a8734d', garment='open-robe', hat='skullcap', beard=dict(color='#9a9184', style='full', length=.05), materials=dict(cloth='#e8e2d6', cloth2='#cdbb93', trim='#b98d45', sash='#6d2a28', hat='#3a4a5c', hat2='#c9a14a')),
    'timurid-woman': dict(avatar='Female_Adult_06', stockings='#4a3526', shoes='#6a4630', garment='dress', flare=.12, neck='none', tucked=.1, materials=dict(cloth='#e8e2d6', sash='#a9813f', trim='#b98d45', hat='#e6dcc6', linen='#efe6d2')),
    'timurid-spear': dict(avatar='Male_Adult_15', garment='robe', hem=.3, hat='timurid-helm', held=['spear'], boots='#33241a', materials=dict(cloth='#e8e2d6', trim='#6c7178', sash='#5a4430')),
    'timurid-archer': dict(avatar='Male_Adult_10', bald=True, garment='robe', hem=.3, hat='fur-crown', held=['bow'], beard=dict(color='#241b15', style='goatee', length=.012), boots='#33241a', materials=dict(cloth='#e8e2d6', trim='#8a6a3a', sash='#5a4430', hat='#7d2a2a', fur='#4a382a')),
    'timurid-rider': dict(avatar='Male_Adult_15', garment='robe', hem=.3, hat='timurid-helm', held=['saber'], boots='#33241a', materials=dict(cloth='#e8e2d6', trim='#6c7178', sash='#5a4430')),
    'colonial-man': dict(avatar='Business_Male_03', garment='tailcoat', shell=True, vest=.07, cuffs=True, cravat=True, hat='tricorne', stockings='#e2dbcb', dye={'torso': '#cbb994', 'thigh': '#8b7a5c'}, materials=dict(cloth='#e8e2d6', trim='#8d7d63', hat='#1d1c1e')),
    'colonial-worker': dict(avatar='Male_Adult_02', garment='waistcoat', hat='slouch', stockings='#d9d2c0', dye={'torso+arm': ('#ddd6c6', dict(keep='skin')), 'thigh': '#6b5a43'}, shell=True, vest=.1, materials=dict(cloth='#e8e2d6', hat='#4a3a2b', gold='#3a2d22'), sleeves=False),
    'colonial-woman': dict(avatar='Female_Adult_07', garment='dress', flare=.24, folds=13, apron=True, hat='mobcap', bald=True, materials=dict(cloth='#e8e2d6', cloth2='#ede7da', sash='#ede7da', hat='#efe9dc', hat2='#c9b9a0')),
    'musketeer': dict(avatar='Male_Adult_02', bald=True, garment='tailcoat', shell=True, vest=.065, cuffs=True, stand=True, hat='tricorne', straps='cross', pack=True, stockings='#26231f', dye={'torso': '#e6dfce', 'thigh': '#e6dfce'}, held=['musket'], materials=dict(cloth='#e8e2d6', trim='#e3dac4', hat='#1a1a1c')),
    'grenadier': dict(avatar='Business_Male_03', garment='tailcoat', shell=True, vest=.065, cuffs=True, stand=True, hat='shako', straps='cross', pack=True, epaulettes=True, stockings='#26231f', dye={'torso': '#efe9dc', 'thigh': '#efe9dc'}, held=['musket'], materials=dict(cloth='#e8e2d6', trim='#a8302f', hat='#1a1a1c', gold='#b03a35')),
    'hussar': dict(avatar='Business_Male_03', garment='tunic', shell=True, stand=True, hat='shako', straps='single', boots='#161412', dye={'thigh+calf': '#d8d0bd'}, held=['saber'], buttons=[-.05, 0, .05], materials=dict(cloth='#e8e2d6', trim='#c79a4a', hat='#1a1a1c')),
    'sansculotte': dict(avatar='Male_Adult_13', garment='waistcoat', shell=True, vest=.08, hat='beret', dye={'torso+arm': ('#d8d0bf', dict(contrast=0)), 'thigh+calf': ('#6d7076', dict(contrast=.35)), 'foot': '#33271e'}, materials=dict(cloth='#e8e2d6', hat='#b0302b', leather='#b0302b')),
    'victorian-man': dict(avatar='Business_Male_01', garment='frock', hat='tophat', cravat='bow', shell=True, vest=.07, dye={'torso': '#a89c86', 'thigh+calf': '#4b4a4c'}, materials=dict(cloth='#d8d2c6', hat='#1b1b1e', hat2='#0e0e10', linen='#2a2a30')),
    'victorian-woman': dict(avatar='Female_Adult_09', garment='dress', flare=.33, folds=17, hat='bonnet', materials=dict(cloth='#e8e2d6', sash='#3a3230', hat='#cdbf9f', hat2='#5a3f3a')),
    'worker': dict(avatar='Business_Male_04', garment='waistcoat', shell=True, vest=.07, hat='flatcap', dye={'torso+arm': '#c9bfaa', 'thigh+calf': '#4a443c', 'foot': '#2a211b'}, materials=dict(cloth='#d8d2c6', hat='#4e463c')),
    'civilwar': dict(avatar='Male_Adult_02', bald=True, garment='frock', shell=True, stand=True, belt=True, hat='kepi', straps='single', pack=True, buttons=[0], dye={'thigh+calf': '#c9c4b8'}, tint=1, tinted=('thigh', 'calf'), held=['rifle'], dyed=('cloth', 'hat'), beard=dict(color='#3d2b1f', style='full', density=.8), materials=dict(cloth='#d8d2c6', hat='#d8d2c6', hat2='#26262b', strap='#26211d')),
    'civilwar-rider': dict(avatar='Male_Adult_02', bald=True, garment='tunic', shell=True, stand=True, belt=True, hat='slouch', boots='#161412', held=['saber'], dyed=('cloth', 'hat'), dye={'thigh+calf': '#c9c4b8'}, tint=1, tinted=('thigh', 'calf'), beard=dict(color='#3d2b1f', style='moustache'), materials=dict(cloth='#d8d2c6', hat='#d8d2c6')),
    'guard-1825': dict(avatar='Business_Male_03', garment='tailcoat', shell=True, stand=True, cuffs=True, hat='shako', straps='cross', pack=True, epaulettes=True, dye={'thigh+calf': '#e6e0d2'}, held=['musket'], materials=dict(cloth='#d8d2c6', trim='#a8302f', hat='#17181a', gold='#b03a35')),
    'officer-1825': dict(avatar='Male_Adult_14', garment='tailcoat', shell=True, stand=True, cuffs=True, hat='bicorne', epaulettes=True, straps='single', buttons=[-.05, .05], boots='#141210', held=['saber'], beard=dict(color='#3d2b1f', style='whiskers'), dye={'thigh+calf': '#e6e0d2'}, materials=dict(cloth='#d8d2c6', trim='#a8302f', hat='#17181a', gold='#c79a4a')),
    'officer-1825-bare': dict(avatar='Business_Male_03', garment='tailcoat', shell=True, stand=True, cuffs=True, epaulettes=True, buttons=[-.05, .05], boots='#141210', dye={'thigh+calf': '#e6e0d2'}, materials=dict(cloth='#d8d2c6', trim='#a8302f', gold='#c79a4a')),
    'greatcoat-1917': dict(avatar='Medical_Male_03', garment='greatcoat', shell=True, stand=True, hat='papakha', straps='single', boots='#1d1815', held=['rifle'], dye={'thigh+calf': '#5d5a48'}, materials=dict(cloth='#d8d2c6', fur='#4b433a', strap='#4a3826')),
    'coat-man': dict(avatar='Medical_Male_03', garment='greatcoat', shell=True, vest=.06, cravat='tie', belt=False, hat='fedora', dye={'torso': '#ddd6c6', 'thigh+calf': '#45413c', 'foot': '#2a211b'}, materials=dict(cloth='#d8d2c6', hat='#4a443c', hat2='#26231f', linen='#ddd6c6', tie='#4a2f2e')),
    'coat-woman': dict(avatar='Female_Adult_09', garment='dress', flare=.1, hem=.24, folds=9, legs=True, stockings='#8d6c56', shoes='#241c18', hat='cloche', materials=dict(cloth='#d8d2c6', sash='#3a3230', hat='#7a6a58', hat2='#2e2723')),
    'headscarf-woman': dict(avatar='Female_Adult_02', garment='dress', flare=.12, hem=.1, folds=11, neck='none', boots='#2b211b', boot='mid', bald=True, hat='platok', age=.45, dyed=('cloth',), materials=dict(cloth='#d8d2c6', sash='#4a4038', hat='#8d5a4a', linen='#d9d2c2')),
    'hanbok-woman': dict(avatar='Female_Adult_03', garment='hanbok', folds=17, materials=dict(cloth='#eee8dc', cloth2='#f1ece1', sash='#b8453f', linen='#faf7f0', hair='#1a1715')),
    'hanbok-man': dict(avatar='Business_Male_02', garment='robe', hem=.16, hat='gat', materials=dict(cloth='#eee8dc', trim='#f6f2e8', linen='#faf7f0', sash='#8c94a0', hat='#1a1a1c', hat2='#1a1a1c')),
    'soldier-1914': dict(avatar='Medical_Male_03', garment='tunic', shell=True, stand=True, pockets=True, belt=True, straps='pack', pack=True, hat='kepi', puttees='#8c8672', dye={'thigh+calf': '#c9c4b8'}, tint=1, tinted=('thigh', 'calf'), held=['rifle'], dyed=('cloth', 'hat'), materials=dict(cloth='#d8d2c6', hat='#d8d2c6', hat2='#7a2a28', strap='#5a4430')),
}
for name, hat in (('brodie', 'brodie'), ('adrian', 'adrian'), ('stahlhelm', 'stahlhelm'), ('pickelhaube', 'pickelhaube')):
    CROWD[name] = dict(CROWD['soldier-1914'], avatar={'brodie': 'Pilot_Male_01', 'adrian': 'Medical_Male_01', 'stahlhelm': 'Pilot_Male_01', 'pickelhaube': 'Business_Male_03'}[name], cap={'brodie': .055, 'stahlhelm': .055, 'adrian': .05}.get(name), stand=name != 'brodie', hat=hat, dyed=('cloth', 'helmet'), materials=dict(cloth='#d8d2c6', helmet='#b9b6a8', strap='#5a4430', leather='#2b211b'))
CROWD.update({
    # indoors: no hats
    'colonial-gent': dict(CROWD['colonial-man'], avatar='Male_Adult_03', grey='#cfc9bd', hat=None),
    'victorian-gent': dict(CROWD['victorian-man'], avatar='Male_Adult_14', hat=None, beard=dict(color='#4a3a2c', style='full', length=.01)),
    'suit-man': dict(avatar='Business_Male_01', **suit('#cfcbc4'), tint=.95, tinted=('torso', 'arm', 'thigh', 'calf')),
    'suit-elder': dict(avatar='Male_Adult_03', age=.4, garment='labcoat', shell=True, vest=.062, bottom=.1, cravat='tie', dye={'torso': '#e6e2d9', 'thigh+calf': '#cfcbc4'}, tint=.95, tinted=('thigh', 'calf'), materials=dict(cloth='#d8d2c6', linen='#e6e2d9', tie='#3a3f52')),
    'suit-broad': dict(avatar='Business_Male_04', garment='labcoat', shell=True, vest=.062, bottom=.1, cravat='tie', dye={'torso': '#e6e2d9', 'thigh+calf': '#cfcbc4'}, tint=.95, tinted=('thigh', 'calf'), materials=dict(cloth='#d8d2c6', linen='#e6e2d9', tie='#5a2a30')),
    'suit-woman': dict(avatar='Business_Female_04', tint=.5),
    'm1': dict(CROWD['soldier-1914'], avatar='Business_Male_06', stand=False, hat='m1', puttees='#a89c7c', dyed=('cloth', 'helmet', 'pack'), materials=dict(cloth='#d8d2c6', helmet='#b3b2a0', strap='#8d8468', leather='#6b6048', pack='#b0ab92', pack2='#8d8468')),
    'sailor': dict(CROWD['soldier-1914'], avatar='Business_Male_06', stand=False, pockets=False, hat=None, pack=False, straps=None, held=[], puttees=None, boots='#1b1a1c', dyed=('cloth',)),
    'police': dict(CROWD['greatcoat-1917'], avatar='Business_Male_03', cap=None, hat='peaked-cap', held=[], pack=False, dyed=('cloth', 'hat'), materials=dict(CROWD['greatcoat-1917']['materials'], hat='#cfc9b8', hat2='#5a2a28')),
    'police-armed': dict(CROWD['greatcoat-1917'], avatar='Business_Male_03', cap=None, hat='peaked-cap', pack=False, dyed=('cloth', 'hat'), materials=dict(CROWD['greatcoat-1917']['materials'], hat='#cfc9b8', hat2='#5a2a28')),
    'modern-man-1': dict(avatar='Male_Adult_02', tint=.6), 'modern-man-2': dict(avatar='Male_Adult_07', tint=.4), 'modern-man-3': dict(avatar='Male_Adult_12', tint=.3), 'modern-man-4': dict(avatar='Business_Male_06', tint=.7),
    'modern-man-5': dict(avatar='Business_Male_02'), 'modern-man-6': dict(avatar='Male_Adult_14', tint=.6),
    'modern-woman-1': dict(avatar='Female_Adult_02', tint=.7), 'modern-woman-2': dict(avatar='Female_Adult_14', tint=.7), 'modern-woman-3': dict(avatar='Business_Female_01', tint=.4), 'modern-woman-4': dict(avatar='Female_Adult_11', tint=.5),
    'modern-woman-5': dict(avatar='Female_Adult_06', tint=.5),
    'doctor': dict(avatar='Medical_Male_03'), 'medic': dict(avatar='Medical_Male_04', hat='skullcap', mask='#e6edec', materials=dict(hat='#2f8f6e', hat2='#2a8062')), 'doctor-woman': dict(avatar='Medical_Female_02'),
    'nurse': dict(avatar='Female_Adult_09', garment='tunic', shell=True, belt=False, neckline='plain', bottom=.12, dye={'thigh+calf': '#dfe5e6'}, dyed=(), materials=dict(cloth='#e6eceb', shirt='#e6eceb')),
    # the wards of Wuhan
    'wuhan-nurse': dict(avatar='Medical_Female_01', dye={'torso+arm': ('#c3dbe0', dict(keep='skin', contrast=.6)), 'thigh+calf': ('#b9d3d9', dict(contrast=.6))}),
    'wuhan-doctor': dict(avatar='Male_Adult_10', tone='#d8a274', glasses='square', garment='labcoat', shell=True, vest=.062, buttons=[], cravat='tie', dye={'torso': '#c3d4de', 'thigh+calf': '#3a4048'}, dyed=(), materials=dict(cloth='#eef0ef', linen='#c3d4de', tie='#33475f', dark='#cfd3d2')),
    'wuhan-doctor-woman': dict(avatar='Business_Female_03', garment='labcoat', shell=True, vest=.06, neckline='plain', buttons=[], dye={'torso': '#93b7c4', 'thigh+calf': '#3a4048'}, dyed=(), materials=dict(cloth='#eef0ef', dark='#cfd3d2')),
    'suited': dict(avatar='Construction_Male_06', strip='cap', hat='hardhood', **uniform('#e6eaee'), tint=.9, tinted=('torso', 'arm', 'thigh', 'calf'), dyed=(), materials=dict(hat='#e9eef2')),
    'spacesuit': dict(avatar='Construction_Male_06', strip='cap', hat='space-helmet', pack=True, **uniform('#e6eaee'), tint=.9, tinted=('torso', 'arm', 'thigh', 'calf'), dyed=(), materials=dict(hat='#eceeee', visor='#7d5a26', metal='#8d969c', pack='#d9dcdc', pack2='#8d969c')),
    'spacesuit-armed': dict(avatar='Construction_Male_06', strip='cap', hat='space-helmet', pack=True, held=['rifle'], **uniform('#e6eaee'), tint=.95, tinted=('torso', 'arm', 'thigh', 'calf'), dyed=('hat', 'pack'), materials=dict(hat='#eceeee', visor='#4a3a22', metal='#5d666c', pack='#d9dcdc', pack2='#8d969c', wood='#2b3036')),
    # Chinese People's Volunteers, winter 1950: quilted cotton, canvas shoes, a cap with ear flaps
    'pva': dict(avatar='Business_Male_02', pockets=True, garment='tunic', shell=True, stand=True, belt=True, bottom=.2, sleeve=.03, folds=30, straps='single', hat='padded-cap', buttons=[0], rows=5, dye={'thigh+calf': '#cfc8b6', 'foot': '#3b3a34'}, tint=1, tinted=('thigh', 'calf'), held=['rifle'], dyed=('cloth', 'hat'), materials=dict(cloth='#d8d2c6', hat='#d8d2c6', fur='#5d4c39', strap='#b7aa88', leather='#4a3a2a', gold='#6a5a40')),
    # a staff officer of the forties and fifties, for every army: the tint gives the cloth of cap, coat and trousers
    'officer': dict(avatar='Pilot_Male_02', garment='tunic', shell=True, belt=True, pockets=True, cap=.055, hat='peaked-cap', buttons=[0], rows=5, epaulettes='flat', dye={'thigh+calf': '#cfc8b6', 'foot': '#1b1815'}, tint=1, tinted=('thigh', 'calf'), dyed=('cloth', 'hat'), materials=dict(cloth='#d8d2c6', hat='#d8d2c6', hat2='#1f1b18')),
    # the same bareheaded, for rooms
    'general': dict(avatar='Business_Male_01', garment='tunic', shell=True, belt=True, pockets=True, buttons=[0], rows=5, epaulettes='flat', dye={'thigh+calf': '#cfc8b6', 'foot': '#1b1815'}, tint=1, tinted=('thigh', 'calf'), dyed=('cloth',), materials=dict(cloth='#d8d2c6')),
    'future-man': dict(avatar='Business_Male_05', garment='tunic', shell=True, stand=True, belt=True, dye={'thigh+calf': '#c9d2da'}, materials=dict(cloth='#e6ebef', trim='#7fe0ff', leather='#3a4a5a')),
    'future-woman': dict(avatar='Female_Adult_14', garment='tunic', shell=True, stand=True, belt=True, dye={'thigh+calf': '#c9d2da'}, materials=dict(cloth='#e6ebef', trim='#7fe0ff', leather='#3a4a5a')),
})

# More faces and clothes for the busy streets
WHOLE = ('torso', 'arm', 'thigh', 'calf')
CROWD.update({
    'colonial-woman-2': dict(CROWD['colonial-woman'], pinned=True, avatar='Female_Adult_02', bald=True, flare=.2, apron=False, neck='kerchief', materials=dict(cloth='#e8e2d6', cloth2='#efe9dc', sash='#cbb994', hat='#efe9dc', hat2='#7d8a96')),
    'colonial-woman-3': dict(CROWD['colonial-woman'], pinned=True, bald=False, avatar='Female_Adult_01', hat='slouch', flare=.22, materials=dict(cloth='#e8e2d6', cloth2='#e6dfcf', sash='#e6dfcf', hat='#cbb27c', gold='#6b4a3a')),
    'colonial-free': dict(CROWD['colonial-worker'], avatar='Male_Adult_12', hat=None),
    'colonial-free-woman': dict(CROWD['colonial-woman'], avatar='Business_Female_01', hat='mobcap', flare=.22, materials=dict(cloth='#e8e2d6', cloth2='#ded5c2', sash='#ded5c2', hat='#d6c7a4', hat2='#8a4a3a')),
    'colonial-man-2': dict(CROWD['colonial-worker'], avatar='Male_Adult_14', garment='tailcoat', sleeves=True, vest=.07, cuffs=True, hat='slouch', dye={'torso': '#bfae8c', 'thigh': '#5d5140'}, materials=dict(cloth='#e8e2d6', trim='#6a5a44', hat='#2e2723', gold='#1f1a17')),
    'sansculotte-2': dict(CROWD['sansculotte'], avatar='Male_Adult_02', garment='tunic', vest=.05, hat='slouch', dye={'torso+arm': ('#d8d0bf', dict(contrast=0)), 'thigh+calf': '#6b6050', 'foot': '#3a2a1e'}, materials=dict(cloth='#e8e2d6', hat='#4a3d30', gold='#b0302b')),
    'victorian-woman-2': dict(CROWD['victorian-woman'], pinned=True, avatar='Female_Adult_07', hat=None, flare=.3),
    'victorian-woman-3': dict(CROWD['victorian-woman'], pinned=True, avatar='Female_Adult_01', hat='slouch', flare=.28, materials=dict(cloth='#e8e2d6', sash='#4a3a34', hat='#d2bd8c', gold='#5a2f2c')),
    'victorian-man-2': dict(CROWD['victorian-man'], avatar='Male_Adult_02', hat='bowler', beard=dict(color='#5a432e', style='moustache'), dye={'torso': '#8d8370', 'thigh+calf': '#5b554b', 'foot': '#2a211b'}, materials=dict(cloth='#d8d2c6', hat='#2b2622', hat2='#141210', linen='#5a2a2a')),
    # 1910s to 1950s
    'cap-man': dict(avatar='Male_Adult_14', garment='labcoat', shell=True, vest=.05, belt=False, hat='flatcap', waist='#6d6352', dye={'torso': '#d6cfbf', 'thigh+calf': '#3f3b36', 'foot': '#2a211b'}, materials=dict(cloth='#d8d2c6', hat='#5a5044')),
    'cap-worker': dict(avatar='Male_Adult_06', garment='waistcoat', shell=True, vest=.08, hat='flatcap', dye={'torso+arm': ('#d9d2c2', dict(contrast=0)), 'thigh+calf': '#4a463f', 'foot': '#2c231c'}, materials=dict(cloth='#d8d2c6', hat='#4e4a44')),
    'elder-coat': dict(avatar='Male_Adult_03', garment='greatcoat', shell=True, age=.6, vest=.06, cravat='bow', belt=False, hat='homburg', beard=dict(style='moustache', color='#a39c90'), dye={'torso': '#5f564b', 'thigh+calf': '#3a3632'}, materials=dict(cloth='#d8d2c6', hat='#33302d', hat2='#1c1b1a', linen='#e4dfd2')),
    'suit-hat': dict(avatar='Business_Male_03', dye={'torso': ('#d2cec6', dict(keep='light')), 'arm+thigh+calf': '#d2cec6'}, hat='fedora', tint=.85, tinted=WHOLE, materials=dict(hat='#5d564c', hat2='#2b2723')),
    'tailored-woman': dict(avatar='Medical_Female_03', strip=True, garment='tunic', shell=True, belt=False, vest=.055, bottom=.1, skirt=.27, legs=True, stockings='#a07e66', shoes='#241c18', dye={'torso': '#e9e2d4'}, hat='beret', materials=dict(cloth='#d8d2c6', hat='#4a4440', leather='#3a3230')),
    'skirt-woman': dict(avatar='Female_Adult_14', garment='dress', flare=.1, hem=.28, folds=11, legs=True, stockings='#a88468', shoes='#33241a', materials=dict(cloth='#d8d2c6', sash='#4a3a30')),
    'cloche-woman': dict(avatar='Female_Adult_14', garment='greatcoat', shell=True, vest=.05, belt=True, legs=True, stockings='#97765f', shoes='#2b211b', dye={'torso': '#d9d2c4'}, hat='cloche', materials=dict(cloth='#d8d2c6', hat='#6a4a44', hat2='#2e2723', leather='#4a3a30')),
    'blouse-woman': dict(avatar='Female_Adult_07', pinned=True, garment='dress', flare=.09, hem=.17, folds=9, legs=True, stockings='#3a322d', shoes='#1f1916', materials=dict(cloth='#d8d2c6', blouse='#ebe5d8', sash='#3a3230')),
    # Bosnia and the armies of 1914
    'fez-man': dict(avatar='Male_Adult_06', garment='waistcoat', shell=True, vest=.1, hat='fez', beard=dict(color='#2b211b', style='moustache'), dye={'torso+arm': ('#ddd5c4', dict(contrast=0)), 'thigh+calf': '#4c4a52', 'foot': '#3a2a1e'}, materials=dict(cloth='#d8d2c6', hat='#8c2a26', hat2='#1b1717')),
    'fez-elder': dict(avatar='Male_Adult_03', garment='greatcoat', shell=True, vest=.08, belt=False, hat='fez', age=.6, beard=dict(style='full', color='#8d857a', length=.012), dye={'torso': '#8a7a5e', 'thigh+calf': '#3d3a3c'}, materials=dict(cloth='#d8d2c6', hat='#8c2a26', hat2='#1b1717')),
    'officer-1914': dict(avatar='Pilot_Male_02', cap=.055, pockets=True, garment='tunic', shell=True, stand=True, belt=True, hat='peaked-cap', boots='#161412', buttons=[-.045, .045], dyed=('cloth', 'hat'), dye={'thigh+calf': '#c9c4b8'}, tint=1, tinted=('thigh', 'calf'), beard=dict(color='#5a4632', style='moustache'), materials=dict(cloth='#d8d2c6', hat='#d8d2c6', hat2='#8a2f2a', trim='#8a2f2a')),
    'staff-1914': dict(avatar='Male_Adult_13', garment='tunic', shell=True, stand=True, belt=True, boots='#161412', buttons=[-.045, .045], epaulettes=True, dyed=('cloth',), dye={'thigh+calf': '#c9c4b8'}, tint=1, tinted=('thigh', 'calf'), beard=dict(color='#6b5c4a', style='moustache'), materials=dict(cloth='#d8d2c6', trim='#8a2f2a', gold='#c9a04f')),
    # children
    'boy': dict(avatar='Male_Child_01', hat='flatcap', dye={'torso+arm': ('#b9b0a0', dict(contrast=0)), 'thigh+calf': '#5b5348', 'foot': '#33271e'}, tint=.8, materials=dict(hat='#6a6054')),
    'korea-boy': dict(avatar='Male_Child_01', eyes='#4a2c1b', tone='#d8a274', bald=True, grey=dict(color='#1f1814', brows=.9), garment='labcoat', shell=True, vest=.03, hat='padded-cap', dye={'torso+arm': ('#8a8372', dict(contrast=.2)), 'thigh+calf': '#6b6252', 'foot': '#3a3129'}, materials=dict(cloth='#7a725e', hat='#6b6350', fur='#4f4438')),
    'girl': dict(avatar='Female_Child_01', garment='dress', flare=.14, hem=.3, folds=13, stockings='#d8d0c0', shoes='#33271e', dye={'thigh+calf': '#d8d0c0'}, materials=dict(cloth='#e8e2d6', sash='#a9543f')),
    'modern-boy': dict(avatar='Male_Child_01', tint=.4), 'modern-girl': dict(avatar='Female_Child_01', tint=.4), 'modern-boy-2': dict(avatar='Male_Child_02', tint=.3),
    # Moscow, August 1991: a conscript in his side cap, a tank driver in black overalls and padded helmet
    'soldat-1991': dict(avatar='Business_Male_06', garment='tunic', shell=True, belt=True, hat='forage', buttons=[0], rows=5, pockets=True, boots='#1b1815', dye={'thigh+calf': '#7a7450'}, materials=dict(cloth='#7f7953', hat='#746e4a', hat2='#746e4a')),
    'tanker-1991': dict(avatar='Male_Adult_06', garment='tunic', shell=True, stand=True, belt=True, hat='skullcap', boots='#171513', dye={'thigh+calf': '#2b2e30'}, materials=dict(cloth='#303436', trim='#25282a', sash='#25282a', hat='#1d1e20', hat2='#2e3033')),
    # Moscow in December: heavy coats, fur hats, a woollen shawl
    # Peasants, carters and post drivers of the Empire: the armyak wrapped over and tied with a sash, a cap of sheepskin, felt boots
    'muzhik': dict(avatar='Male_Adult_02', garment='robe', hem=.14, hat='papakha', boots='#8a8172', beard=dict(color='#4a3626', style='full', length=.05), dyed=('cloth',), materials=dict(cloth='#d8d2c6', trim='#6b5a48', sash='#8a3a30', hat='#4a3a2d', fur='#4a3a2d')),
    'muzhik-2': dict(avatar='Male_Adult_05', garment='robe', hem=.2, hat='skullcap', boots='#7d7364', age=.55, beard=dict(color='#9a9184', style='full', length=.08), dyed=('cloth',), materials=dict(cloth='#d8d2c6', trim='#5b4c3e', sash='#4f6a72', hat='#5d4b3b', hat2='#4a3a2d')),
    'yamshchik': dict(avatar='Male_Adult_06', garment='robe', hem=.1, hat='papakha', boots='#2a211b', beard=dict(color='#6d4a2c', style='full', length=.035), dyed=('cloth',), materials=dict(cloth='#d8d2c6', trim='#c79a4a', sash='#c0392b', hat='#2c2520', fur='#2c2520')),
    'winter-man': dict(avatar='Male_Adult_14', garment='greatcoat', shell=True, vest=.06, belt=False, hat='ushanka', boots='#1f1b18', dye={'torso': '#6d5a4e', 'thigh+calf': '#34363a'}, materials=dict(cloth='#d8d2c6', fur='#3b2f27')),
    'winter-man-2': dict(avatar='Male_Adult_06', garment='labcoat', shell=True, vest=.06, belt=True, hat='ushanka', boots='#1f1b18', dye={'torso': '#7a6a5a', 'thigh+calf': '#3b4049'}, materials=dict(cloth='#d8d2c6', fur='#6d6a66')),
    'winter-woman': dict(avatar='Female_Adult_02', boots='#2a201a', garment='greatcoat', shell=True, belt=True, bald=True, buttons=[-.045, .045], rows=4, hat='shawl', age=.3, materials=dict(cloth='#d8d2c6', hat='#8a7460', leather='#3a2f2a', gold='#2f2823')),
    # undyed, so that the scene's colour is the one that shows
    'modern-man-7': dict(avatar='Male_Adult_06', dye={'torso+arm': ('#d2cdc4', dict(contrast=.45))}, tint=.8), 'modern-man-8': dict(avatar='Male_Adult_10', tone='#d8a274', dye={'torso+arm': ('#d2cec8', dict(contrast=.55))}, tint=.8),
    'modern-man-9': dict(avatar='Male_Adult_08', dye={'torso+arm': ('#d2cdc4', dict(keep='skin', contrast=.8))}, tint=.8), 'modern-man-10': dict(avatar='Male_Adult_20'),
    'modern-man-11': dict(avatar='Male_Adult_17', dye={'torso+arm': ('#cfcac0', dict(contrast=.12))}, tint=.8),
    'modern-woman-6': dict(avatar='Female_Adult_01', dye={'torso+arm': ('#d6d1c8', dict(keep='skin', contrast=.7))}, tint=.8), 'modern-woman-7': dict(avatar='Female_Adult_15', dye={'torso+arm': ('#d2cec8', dict(keep='skin', contrast=.7))}, tint=.8),
})

# Women of the forties, fifties and sixties: a belted coat over bare hair or a tied headscarf, a plain dress to the knee
CROWD.update({
    'utility-woman': dict(CROWD['cloche-woman'], avatar='Female_Adult_01', pinned=True, hat=None),
    'scarf-woman': dict(CROWD['cloche-woman'], avatar='Female_Adult_09', bald=True, hat='platok', materials=dict(cloth='#d8d2c6', hat='#8a6a5a', leather='#3a302a', linen='#d9d2c2')),
    'dress-woman': dict(CROWD['skirt-woman'], avatar='Female_Adult_08', flare=.07, hem=.36, folds=13, stockings='#b08d74', shoes='#241c18', materials=dict(cloth='#d8d2c6', sash='#33291f')),
})

# Lincoln's visitors, Paris in the 1790s and at the coronation
CROWD.update({
    'victorian-elder': dict(CROWD['victorian-man'], avatar='Male_Adult_03', hat=None, grey='#c9c4ba', beard=dict(color='#c9c4ba', style='whiskers')),
    'victorian-clerk': dict(CROWD['victorian-man'], avatar='Business_Male_06', hat=None, garment='waistcoat', vest=.08, dye={'torso+arm': ('#e4dfd2', dict(contrast=0)), 'thigh+calf': '#45413c'}),
    'wide-awake': dict(CROWD['victorian-man'], avatar='Medical_Male_01', hat='kepi', cravat='bow', garment='frock'),
    'victorian-free': dict(CROWD['victorian-man'], avatar='Business_Male_05', hat=None),
    'guard-1793': dict(CROWD['grenadier'], hat='bicorne'),
    'hessian': dict(CROWD['grenadier'], avatar='Medical_Male_03', hat='brass-cap', epaulettes=False, beard=dict(style='moustache', color='#1f1812'), materials=dict(cloth='#e8e2d6', trim='#a8302f', hat='#8f2b2a', gold='#c99d45', plume='#e6dfce')),
    'bishop': dict(avatar='Male_Adult_05', garment='open-robe', hat='mitre', materials=dict(cloth='#e8e2d6', cloth2='#f4efe2', trim='#c39a48', sash='#c39a48', hat='#f2ead6')),
    'courtier': dict(CROWD['grenadier'], avatar='Business_Male_06', hat=None, straps=None, pack=False, held=[], sashover=True, boots=None, stockings='#efe8d8', shoes='#1d1a18', materials=dict(cloth='#e8e2d6', trim='#c99a3e', gold='#d8ab4c', sash='#b3262f')),
    'court-lady': dict(avatar='Female_Adult_09', garment='dress', flare=.16, folds=15, stand=True, hat=None, materials=dict(cloth='#f1e9da', sash='#c99a3e', trim='#c99a3e', gold='#d8ab4c')),
})

CROWD.update({
    # the hall at Serpukhov-15
    'soviet-officer': dict(avatar='Business_Male_04', garment='labcoat', shell=True, vest=.058, bottom=.1, cravat='tie', epaulettes='flat', dye={'torso': '#b3ac84', 'thigh+calf': '#565a3c'}, dyed=(), materials=dict(cloth='#62633f', linen='#b3ac84', tie='#2b2d25', gold='#b8a05a', dark='#b8a05a')),
    'soviet-officer-2': dict(avatar='Business_Male_06', epaulettes='flat', dye={'torso+arm': ('#aba67e', dict(contrast=.35)), 'thigh+calf': '#5a5e40'}, materials=dict(gold='#b8a05a')),
    'soviet-signals': dict(avatar='Business_Female_04', epaulettes='flat', dye={'torso+arm': ('#666845', dict(keep='skin', contrast=.35)), 'thigh+calf': '#565a3c'}, materials=dict(gold='#b8a05a')),
    # Seoul in the summer of 1983
    'seoul-man': dict(avatar='Male_Adult_10', tone='#d8a274', dye={'torso+arm': ('#e6e2d6', dict(contrast=.25)), 'thigh+calf': '#5d5a52'}, tint=.75),
    'seoul-man-2': dict(avatar='Business_Male_02', garment='waistcoat', shell=True, neckline='band', strip=True, vest=.09, dye={'torso+arm': '#ebe8de', 'thigh+calf': '#6c675b'}, materials=dict(cloth='#d8d2c6')),
    'seoul-elder': dict(avatar='Business_Male_02', grey='#bdb8ad', age=.8, glasses='square', dye={'torso+arm': ('#e3dfd2', dict(contrast=.2)), 'thigh+calf': '#7a7466'}, tint=.6),
    'seoul-woman': dict(avatar='Business_Female_03', dye={'torso+arm+thigh+calf': ('#ded8cc', dict(keep='skin', contrast=.05))}, tint=.8, tinted=('torso', 'arm', 'thigh', 'calf')),
    'seoul-woman-2': dict(avatar='Female_Adult_03', stockings='#b98f74', shoes='#2b211b', garment='dress', flare=.13, hem=.36, folds=9, materials=dict(cloth='#d8d2c6', sash='#5a6472')),
    'seoul-mother': dict(avatar='Female_Adult_03', grey=dict(color='#cbc6bb', loose=True), garment='hanbok', folds=17, age=.95, materials=dict(cloth='#d8d2c6', cloth2='#eee8dc', sash='#7f93a2', linen='#faf7f0')),
    'seoul-host': dict(avatar='Business_Male_02', **suit('#2f3a52')),
    # Officers of the North Korean and Chinese armies at Panmunjom
    'east-officer': dict(avatar='Business_Male_02', garment='tunic', shell=True, belt=True, pockets=True, hat='peaked-cap', buttons=[0], rows=5, boots='#1b1815', dye={'thigh+calf': '#cfc8b6'}, tint=1, tinted=('thigh', 'calf'), dyed=('cloth', 'hat'), materials=dict(cloth='#d8d2c6', hat='#d8d2c6', hat2='#7d2a24')),
    'east-general': dict(avatar='Business_Male_02', age=.6, garment='tunic', shell=True, belt=True, pockets=True, stand=True, buttons=[0], rows=5, boots='#1b1815', epaulettes='flat', dye={'thigh+calf': '#cfc8b6'}, tint=1, tinted=('thigh', 'calf'), dyed=('cloth',), materials=dict(cloth='#d8d2c6')),
    # Wuhan in January: winter jackets
    'wuhan-man': dict(avatar='Male_Adult_10', tone='#d8a274', garment='greatcoat', shell=True, belt=False, bottom=.08, buttons=[.008], rows=5, sleeve=.014, dye={'thigh+calf': '#3a4048'}, materials=dict(cloth='#d8d2c6', gold='#2b2c30')),
    'wuhan-woman': dict(avatar='Business_Female_03', garment='greatcoat', shell=True, belt=False, buttons=[.03], rows=4, sleeve=.012, dye={'thigh+calf': '#33363c'}, materials=dict(cloth='#d8d2c6', gold='#2b2c30')),
    'wuhan-woman-2': dict(avatar='Female_Adult_03', garment='labcoat', shell=True, vest=.062, bottom=.08, neckline='plain', buttons=[], dye={'torso': '#7a6f78', 'thigh+calf': '#3a4150'}, materials=dict(cloth='#d8d2c6', dark='#8a8178')),
    # Lagos in 2100: long shirts and headwraps beside the uniforms of the summit
    'lagos-man': dict(avatar='Male_Adult_12', garment='robe', front='placket', sash=False, hem=.36, flare=.05, sleeve=.03, folds=7, hat='skullcap', dye={'thigh+calf': '#d9d2c2', 'foot': '#4a3526'}, materials=dict(cloth='#e8e2d6', trim='#c9a14a', hat='#7a2f3a', hat2='#c9a14a')),
    'lagos-woman': dict(avatar='Business_Female_01', stockings='#6b4630', shoes='#8a5a34', bald=True, garment='dress', flare=.12, folds=9, hem=.1, hat='headwrap', neck='none', dyed=('cloth', 'hat'), materials=dict(cloth='#e8e2d6', sash='#e0a53a', hat='#f0e4c4', hat2='#7a2f3a')),
    'lagos-woman-2': dict(avatar='Business_Female_01', garment='tunic', shell=True, stand=True, belt=True, dye={'thigh+calf': '#c9d2da'}, materials=dict(cloth='#e6ebef', trim='#ffc94a', leather='#3a4a5a')),
    'lagos-girl': dict(avatar='Female_Child_01', eyes='#43271a', grey=dict(color='#1a1310', brows=.9), tone='#5e3d2a', bald=True, garment='dress', flare=.14, hem=.3, folds=13, hat='headwrap', dyed=('cloth', 'hat'), stockings='#5e3d2a', shoes='#c9a14a', dye={'thigh+calf': '#5e3d2a'}, materials=dict(cloth='#e8d9a8', sash='#2f6b86', hat='#e8d9a8', hat2='#b4532f')),
    'lagos-boy': dict(avatar='Male_Child_01', eyes='#43271a', tone='#5a3a28', tint=.5, dye={'torso+arm': ('#d8cdb4', dict(contrast=.2)), 'thigh+calf': '#4a5a6c'}),
    # Korea in the winters of the war: padded coats, a cloth tied over the hair
    'korea-man': dict(avatar='Male_Adult_10', tone='#d09a6c', bald=True, garment='greatcoat', shell=True, belt=False, buttons=[.01], rows=5, sleeve=.012, hat='padded-cap', dye={'torso': '#d9d2c2', 'thigh+calf': '#5a564c', 'foot': '#2f2a26'}, materials=dict(cloth='#d8d2c6', hat='#5f5a4c', fur='#4f4438', gold='#3a332b')),
    'korea-woman': dict(avatar='Female_Adult_03', bald=True, garment='hanbok', hat='shawl', folds=15, materials=dict(cloth='#d8d2c6', cloth2='#cfc6b4', sash='#8a8172', linen='#f3eee2', hat='#b9ad98')),
})
# A second face for the kinds that fill whole ranks and squares. Crowd.tsx (TWINS) lets the members take turns.
_tash = lambda color: dict(beard=dict(style='moustache', color=color))
CROWD.update({f'{k}-b': dict(CROWD[k], **more) for k, more in {
    'brodie': dict(avatar='Medical_Male_03', cap=None, **_tash('#5a3f2a')),
    'adrian': dict(avatar='Male_Adult_13', cap=None, **_tash('#4a3324')),
    'stahlhelm': dict(avatar='Business_Male_03', cap=None),
    'soldier-1914': dict(avatar='Male_Adult_14', **_tash('#6b4a30')),
    'm1': dict(avatar='Pilot_Male_02', cap=.055),
    'pva': dict(avatar='Male_Adult_10', tone='#d09a6c', bald=True),
    'civilwar': dict(avatar='Male_Adult_13', cap=None, beard=dict(color='#6a4a30', style='whiskers')),
    'greatcoat-1917': dict(avatar='Male_Adult_13', cap=None, **_tash('#6e4c30')),
    'musketeer': dict(avatar='Male_Adult_14'),
    'grenadier': dict(avatar='Medical_Male_03', cap=None, **_tash('#2f221a')),
    'hessian': dict(avatar='Male_Adult_13', cap=None, **_tash('#3a2a1c')),
    'timurid-man': dict(avatar='Male_Adult_10', bald=True, dye={'foot': '#4a3322'}, garment='robe', hat='skullcap', beard=dict(color='#241b15', style='goatee', length=.01), materials=dict(cloth='#e8e2d6', cloth2='#c8b48c', trim='#8f3b32', sash='#3f5a52', hat='#27434a', hat2='#c9a14a')),
    'timurid-spear': dict(avatar='Male_Adult_17', cap=.05, strip=True, bald=True, beard=dict(color='#241b15', style='full')),
    'timurid-woman': dict(avatar='Female_Adult_11', bald=True, hat='shawl', flare=.16, materials=dict(cloth='#e8e2d6', sash='#7d2f35', trim='#b98d45', hat='#a8453f', linen='#efe6d2')),
    'guard-1825': dict(avatar='Male_Adult_14', **_tash('#5a4330')),
    'officer-1825-bare': dict(avatar='Business_Male_06', beard=dict(color='#3d2b1f', style='whiskers')),
    'victorian-gent': dict(avatar='Male_Adult_13', dye={'torso': '#8f8878', 'thigh+calf': '#4b4a4c'}, beard=dict(color='#7d7266', style='whiskers')),
    'victorian-free': dict(avatar='Male_Adult_12', beard=dict(color='#1c1614', style='chin')),
    'general': dict(avatar='Male_Adult_13', **_tash('#6d6458')),
    'suit-man': dict(avatar='Business_Male_03'),
    'east-officer': dict(avatar='Male_Adult_10', tone='#d29c6e', bald=True),
    'east-general': dict(avatar='Male_Adult_10', tone='#d29c6e', age=None),
    'hanbok-man': dict(avatar='Male_Adult_10', tone='#d8a274', bald=True, dye={'thigh+calf': '#e4ddce', 'foot': '#2a2622'}, materials=dict(cloth='#eee8dc', trim='#f6f2e8', linen='#faf7f0', sash='#a9a08c', hat='#1a1a1c', hat2='#1a1a1c')),
    'hanbok-woman': dict(avatar='Business_Female_03', materials=dict(cloth='#eee8dc', cloth2='#ece4d2', sash='#3f5f8a', linen='#faf7f0', hair='#1a1715')),
}.items()})
# Timur's opponents: the Ming garrison of the Wall, the horsemen of the steppe khans, the Sultan's janissaries and riders.
CROWD.update({
    'ming-spear': dict(avatar='Business_Male_02', garment='robe', hem=.3, belt=True, hat='ming-helm', held=['spear'], boots='#1c1815', materials=dict(cloth='#e8e2d6', trim='#8a2a26', sash='#3a2a20', plume='#b3322a')),
    'ming-archer': dict(avatar='Male_Adult_10', tone='#d8a274', bald=True, garment='robe', hem=.3, hat='ming-hat', held=['bow'], beard=dict(color='#1c1815', style='goatee', length=.012), boots='#1c1815', materials=dict(cloth='#e8e2d6', trim='#8a2a26', sash='#6d2a28', hat='#a5302a', hat2='#2a2320')),
    'ming-rider': dict(avatar='Male_Adult_10', tone='#d8a274', bald=True, garment='robe', hem=.3, hat='ming-helm', held=['saber'], boots='#1c1815', materials=dict(cloth='#e8e2d6', trim='#c9a14a', sash='#6d2a28', plume='#b3322a')),
    'horde-spear': dict(avatar='Male_Adult_10', bald=True, garment='robe', hem=.24, hat='fur-crown', held=['spear'], beard=dict(color='#201812', style='goatee', length=.014), boots='#2b2019', materials=dict(cloth='#e8e2d6', cloth2='#8d7a5a', trim='#6a4a30', sash='#4a3626', hat='#4a3a5a', fur='#3f2f22')),
    'horde-rider': dict(avatar='Business_Male_02', garment='robe', hem=.24, hat='fur-crown', held=['saber'], beard=dict(color='#1c1612', style='goatee', length=.02), boots='#2b2019', materials=dict(cloth='#e8e2d6', cloth2='#7a5a3f', trim='#6a4a30', sash='#6d2a28', hat='#3a4a5c', fur='#4d3a2a')),
    'janissary': dict(avatar='Male_Adult_15', garment='robe', hem=.24, hat='bork', held=['spear'], beard=dict(color='#231b16', style='moustache'), boots='#8a2f26', materials=dict(cloth='#e8e2d6', trim='#c9a14a', sash='#a5302a', hat='#efe9dc')),
    'janissary-archer': dict(avatar='Male_Adult_07', bald=True, garment='robe', hem=.24, hat='bork', held=['bow'], beard=dict(color='#2a2019', style='moustache'), boots='#8a2f26', materials=dict(cloth='#e8e2d6', trim='#c9a14a', sash='#27434a', hat='#efe9dc')),
    'sipahi': dict(avatar='Male_Adult_15', garment='robe', hem=.3, hat='turban', held=['saber'], beard=dict(color='#231b16', style='full', length=.018), boots='#8a2f26', materials=dict(cloth='#e8e2d6', trim='#c9a14a', sash='#3f5a52', hat='#efe9dc', hat2='#a5302a')),
})
# The harbour of Trebizond in 1405: Greeks of the Pontic coast, and the Genoese who lend them ships.
CROWD.update({
    'pontic-man': dict(avatar='Male_Adult_07', bald=True, garment='robe', front='placket', stand=True, hem=.1, flare=.07, sleeve=.02, hat='felt-cap', boots='#3a271b', beard=dict(color='#2a1f18', style='full', length=.03), materials=dict(cloth='#e8e2d6', trim='#8a6a3c', sash='#5a2b26', hat='#4a3a2e', hat2='#a08a68')),
    'pontic-man-b': dict(avatar='Male_Adult_05', garment='robe', front='placket', stand=True, hem=.1, flare=.07, sleeve=.02, hat='felt-cap', boots='#3a271b', beard=dict(color='#a39a8e', style='full', length=.045), materials=dict(cloth='#e8e2d6', trim='#a9813f', sash='#3f4f5a', hat='#7a2f2b', hat2='#d8c7a2')),
    'pontic-woman': dict(avatar='Female_Adult_09', bald=True, garment='dress', apron=True, hat='shawl', flare=.13, shoes='#4a3021', stockings='#d9d2c2', materials=dict(cloth='#e8e2d6', cloth2='#efe9dc', sash='#a8453f', trim='#a8453f', hat='#efe9dc', linen='#f2ecdf')),
    'pontic-woman-b': dict(avatar='Female_Adult_14', bald=True, garment='dress', apron=True, hat='shawl', flare=.13, shoes='#4a3021', stockings='#d9d2c2', materials=dict(cloth='#e8e2d6', cloth2='#e2d6bd', sash='#3f5f6a', trim='#3f5f6a', hat='#b9803f', linen='#f2ecdf')),
    'genoese': dict(avatar='Male_Adult_13', garment='robe', front='placket', stand=True, hem=.4, flare=.045, folds=13, sleeve=.012, hat='felt-cap', stockings='#4a2b2e', shoes='#2b1d15', dye={'thigh': '#4a2b2e'}, beard=dict(color='#5a3c28', style='stubble'), materials=dict(cloth='#e8e2d6', trim='#d8c9a4', sash='#3a271b', hat='#9c2f2a', hat2='#8a2825')),
    'genoese-b': dict(avatar='Male_Adult_14', garment='robe', front='placket', stand=True, hem=.16, flare=.09, sleeve=.05, hat='turban', stockings='#2f2a33', shoes='#2b1d15', dye={'thigh': '#2f2a33'}, beard=dict(color='#4a3424', style='goatee', length=.012), materials=dict(cloth='#e8e2d6', trim='#4a3626', sash='#2b1d15', hat='#8a2a2c', hat2='#a5423a')),
})
# A third and a second one more, from faces that nobody wore yet.
OLD = lambda color='#c9c4ba', k=.8: dict(grey=color, age=k)
CROWD.update({k: dict(CROWD[base], **more) for k, base, more in (
    ('timurid-man-c', 'timurid-man', dict(avatar='Male_Adult_17', cap=.05, strip=True, bald=True, dye={'foot': '#4a3322'}, materials=dict(cloth='#e8e2d6', trim='#7a5a33', sash='#7d2a2a', hat='#efe8d6', hat2='#27434a'))),
    ('timurid-elder-b', 'timurid-elder', dict(avatar='Male_Adult_07', tone=None, bald=True, **OLD('#8d857a', .7), hat='turban', beard=dict(color='#6f675c', style='full', density=.7), materials=dict(cloth='#e8e2d6', cloth2='#cdbb93', trim='#7d2a2a', sash='#3f5a52', hat='#e9dfc8', hat2='#5a3a2a'))),
    ('timurid-spear-c', 'timurid-spear', dict(avatar='Male_Adult_07', bald=True)),
    ('fez-man-b', 'fez-man', dict(avatar='Male_Adult_17', cap=.05, strip=True, bald=True, beard=None)),
    ('hanbok-elder', 'hanbok-man', dict(**OLD('#cfcabf', .95), beard=dict(color='#cbc6bb', style='goatee', length=.026), materials=dict(cloth='#eee8dc', trim='#f6f2e8', linen='#faf7f0', sash='#8c94a0', hat='#1a1a1c', hat2='#1a1a1c'))),
    ('korea-man-b', 'korea-man', dict(avatar='Business_Male_02', tone=None, age=.4, bald=False)),
    ('pva-c', 'pva', dict(avatar='Male_Adult_09', cap=None, bald=True, cropped=True)),
    ('colonial-man-b', 'colonial-man', dict(avatar='Male_Adult_16', materials=dict(cloth='#e8e2d6', trim='#6d5a44', hat='#241f1b'))),
    ('colonial-worker-b', 'colonial-worker', dict(avatar='Male_Adult_08')),
    ('sansculotte-b', 'sansculotte', dict(avatar='Male_Adult_11', beard=dict(color='#6b4c34', style='stubble'))),
    ('victorian-man-b', 'victorian-man', dict(avatar='Male_Adult_20', strip=True)),
    ('worker-b', 'worker', dict(avatar='Male_Adult_16')),
    ('coat-man-b', 'coat-man', dict(avatar='Male_Adult_11')),
    ('cap-worker-b', 'cap-worker', dict(avatar='Male_Adult_08')),
    ('suit-hat-b', 'suit-hat', dict(avatar='Business_Male_01')),
    ('civilwar-c', 'civilwar', dict(avatar='Male_Adult_20', cap=None, strip=True, beard=None)),
    ('civilwar-freed', 'civilwar', dict(avatar='Male_Adult_12', beard=None)),
    ('civilwar-freed-b', 'civilwar', dict(avatar='Business_Male_05', tone='#7a4f36', beard=dict(color='#1c1614', style='moustache'))),
    ('brodie-c', 'brodie', dict(avatar='Male_Adult_11', cap=None)),
    ('m1-c', 'm1', dict(avatar='Male_Adult_08', cap=None)),
    ('stahlhelm-c', 'stahlhelm', dict(avatar='Male_Adult_08', cap=None)),
    ('soldier-1914-c', 'soldier-1914', dict(avatar='Male_Adult_16', cap=None)),
    ('greatcoat-1917-c', 'greatcoat-1917', dict(avatar='Male_Adult_20', cap=None, strip=True)),
    ('nurse-b', 'nurse', dict(avatar='Medical_Female_03', strip=True, dye={'torso+arm+thigh+calf': '#e6eceb'})),
    ('coat-woman-b', 'coat-woman', dict(avatar='Medical_Female_03', strip=True, bald=True, materials=dict(cloth='#d8d2c6', sash='#4a3a30', hat='#4a4f5a', hat2='#23262c'))),
    # January 2020: whoever goes out covers the mouth
    ('wuhan-man-mask', 'wuhan-man', dict(mask='#a9cbe0')), ('wuhan-woman-mask', 'wuhan-woman', dict(mask='#eef0ee')), ('wuhan-woman-2-mask', 'wuhan-woman-2', dict(mask='#a9cbe0')),
    ('modern-man-3-mask', 'modern-man-3', dict(mask='#a9cbe0')), ('modern-man-6-mask', 'modern-man-6', dict(mask='#2c3036')), ('modern-woman-2-mask', 'modern-woman-2', dict(mask='#eef0ee')), ('modern-woman-5-mask', 'modern-woman-5', dict(mask='#a9cbe0')),
)})

CROWD['ensign-1825'] = dict(CROWD['officer-1825-bare'], avatar='Male_Adult_11')  # nineteen years old
# Children of every time and place, from the four bodies of children there are.
_DARK = dict(eyes='#4a2c1b', grey=dict(color='#1f1814', brows=.9))
CROWD.update({
    'timurid-boy': dict(avatar='Male_Child_01', **_DARK, tone='#b98a62', bald=True, garment='robe', flare=.09, hem=.24, hat='skullcap', dye={'thigh+calf': '#d9ceb6', 'foot': '#5b3a26'}, materials=dict(cloth='#e8e2d6', trim='#8f3b32', sash='#7a5a33', hat='#27434a', hat2='#d9c08a')),
    'timurid-boy-b': dict(avatar='Male_Child_01', **_DARK, tone='#c0926a', bald=True, garment='robe', flare=.09, hem=.16, hat='skullcap', dye={'thigh+calf': '#cdbf9f', 'foot': '#4a3322'}, materials=dict(cloth='#e8e2d6', trim='#27434a', sash='#8b3235', hat='#7d2a2a', hat2='#e0c48c')),
    'timurid-girl': dict(avatar='Female_Child_02', **_DARK, garment='dress', neck='none', flare=.1, hem=.16, folds=11, stockings='#b8453f', shoes='#5b3a26', dye={'thigh+calf': '#b8453f'}, dyed=('cloth',), materials=dict(cloth='#e8e2d6', sash='#a9813f', hat='#8b3235', hat2='#e0c48c')),
    'colonial-boy': dict(avatar='Male_Child_01', garment='waistcoat', shell=True, vest=.08, hat='slouch', stockings='#d9d2c0', dye={'torso+arm': ('#ddd6c6', dict(contrast=0)), 'thigh': '#6b5a43'}, dyed=('cloth',), materials=dict(cloth='#e8e2d6', hat='#4a3a2b', gold='#3a2d22')),
    'free-boy': dict(avatar='Male_Child_02', garment='waistcoat', shell=True, vest=.07, hat='flatcap', stockings='#d9d2c0', dye={'torso+arm': ('#ddd6c6', dict(contrast=0)), 'thigh': '#5d5140', 'foot': '#33271e'}, dyed=('cloth',), materials=dict(cloth='#e8e2d6', hat='#54483a', gold='#3a2d22')),
    'colonial-girl': dict(avatar='Female_Child_01', garment='dress', flare=.2, hem=.14, folds=13, apron=True, hat='mobcap', bald=True, stockings='#d9d2c0', shoes='#33271e', dye={'thigh+calf': '#d9d2c0'}, dyed=('cloth',), materials=dict(cloth='#e8e2d6', cloth2='#ede7da', sash='#ede7da', hat='#efe9dc', hat2='#c9b9a0')),
    'paris-boy': dict(avatar='Male_Child_01', garment='waistcoat', shell=True, vest=.06, hat='beret', dye={'torso+arm': ('#d8d0bf', dict(contrast=0)), 'thigh+calf': ('#6d7076', dict(contrast=.35)), 'foot': '#33271e'}, dyed=('cloth',), materials=dict(cloth='#e8e2d6', hat='#b0302b')),
    'muzhik-boy': dict(avatar='Male_Child_01', garment='robe', flare=.09, hem=.2, hat='papakha', boots='#8a8172', dyed=('cloth',), materials=dict(cloth='#d8d2c6', trim='#6b5a48', sash='#8a3a30', hat='#5a4838', fur='#5a4838')),
    'muzhik-girl': dict(avatar='Female_Child_01', garment='dress', flare=.12, hem=.12, folds=11, neck='none', boots='#5b4c3e', bald=True, hat='platok', dyed=('cloth',), materials=dict(cloth='#d8d2c6', sash='#4a4038', hat='#a8453f', linen='#d9d2c2')),
    'victorian-boy': dict(avatar='Male_Child_01', garment='tunic', shell=True, vest=.05, hat='flatcap', dye={'torso+arm': ('#d8d0bf', dict(contrast=0)), 'thigh+calf': '#5b5348', 'foot': '#33271e'}, dyed=('cloth',), materials=dict(cloth='#e8e2d6', hat='#4a4038', gold='#3a2d22')),
    'victorian-girl': dict(avatar='Female_Child_01', garment='dress', flare=.2, hem=.26, folds=15, hat='bonnet', stockings='#e4ddce', shoes='#2a211b', dye={'thigh+calf': '#e4ddce'}, dyed=('cloth',), materials=dict(cloth='#e8e2d6', sash='#3a3230', hat='#cdbf9f', hat2='#8a3a3a')),
    'hanbok-boy': dict(avatar='Male_Child_01', **_DARK, tone='#d8a274', garment='labcoat', shell=True, vest=.03, bottom=.06, dye={'torso+arm': ('#eee8dc', dict(contrast=.2)), 'thigh+calf': '#e4ddce', 'foot': '#2a2622'}, dyed=('cloth',), materials=dict(cloth='#eee8dc')),
    'hanbok-girl': dict(avatar='Male_Child_01', **_DARK, tone='#dca87c', hair=dict(offset=.012, low=-.05), garment='hanbok', flare=.17, hem=.05, folds=13, dye={'foot': '#e6e0d2'}, dyed=('cloth',), materials=dict(cloth='#eee8dc', cloth2='#f1ece1', sash='#b8453f', linen='#faf7f0', hair='#1a1715')),
})
# Who serves a gun has laid down rifle, pack and belts. `blue` is the artillery of 1781 and 1792, `union` that of 1863 in its short red-braided jacket.
_FREE = dict(held=[], pack=False, straps=None)
CROWD.update({f'gunner-{k}{twin}': dict(CROWD[base + twin], **_FREE, **more) for twin in ('', '-b') for k, base, more in (
    ('m1', 'm1', dict(dyed=('cloth', 'helmet'))), ('brodie', 'brodie', {}), ('stahlhelm', 'stahlhelm', {}), ('pickelhaube', 'pickelhaube', {}), ('adrian', 'adrian', {}),
    ('blue', 'musketeer', dict(materials=dict(cloth='#e8e2d6', trim='#a83a30', hat='#1a1a1c'))),
    ('union', 'civilwar', dict(garment='tunic', buttons=[0], rows=9, cuffs=True, materials=dict(cloth='#d8d2c6', hat='#d8d2c6', hat2='#26262b', strap='#26211d', trim='#a5342c'))),
) if base + twin in CROWD})

# In Peace Lane they cover their mouths: HeroCharacter puts these bodies on.
for k, colour in {'linmei-coat': '#eef0ee', 'chen': '#a9cbe0', 'wu': '#a9cbe0', 'luo': '#eef0ee'}.items():
    HEROES[f'{k}-mask'] = dict(HEROES[k], mask=colour)

CAST = [dict(v, id=k) for k, v in HEROES.items()] + [dict(v, id='c-' + k, crowd=True) for k, v in CROWD.items()]
