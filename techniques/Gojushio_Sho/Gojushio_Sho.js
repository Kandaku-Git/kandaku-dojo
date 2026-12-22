// FICHIER DE CONFIGURATION DU KATA Gojushio Sho

// 1. Extension des images
window.EXTENSION = `.webp`;

// 2. Nombre d’images
// Fichiers attendus de Gojushio_Sho_1.webp à Gojushio_Sho_99.webp.
window.COUNT = 99;

// 3. Description affichée dans la bulle d’information (facultative)
window.DESCRIPTION = `<b>Gojushio Sho</b> est un kata avancé de karaté <b>Shotokan</b>. Son nom évoque « cinquante-quatre pas ». Il s’inscrit dans la tradition du <b>Shuri-te</b> d’Okinawa, où sa forme ancienne était connue sous le nom d’<b>Useishi</b>. Cette forme est notamment associée à l’enseignement du maître <b>Ankō Itosu</b>.<br><br>
Le kata se distingue par ses blocages à main ouverte, ses séries de <b>Nukite</b> et ses changements de direction. L’alternance entre gestes contrôlés et enchaînements rapides demande de la précision, des appuis stables et une bonne maîtrise du rythme.`;

// 4. Arrière-plan (1 = blanc, 0 = noir ou transparent)
window.BACKGROUND = 1;

// 5. Durée par défaut en millisecondes
window.SLIDEDURATION = 800;

// 6. Données techniques à compléter
// _L1  = technique, _L2  = position.
// Écrire le texte après la clé, sur la même ligne.
// Entourer un nom de technique de < > pour activer le lien de vocabulaire.
// Pour une durée particulière, ajouter une ligne telle que Gojushio_Sho_1_TIME 1200.
// Les lignes laissées vides après leur clé ne produisent pas de légende.

// Légende vide : espace insécable U+00A0 saisie entre guillemets. Le build refuse les séquences d’échappement.
window.DONNEES = `
Gojushio_Sho_1_L1 Yoi
Gojushio_Sho_1_L2 <Hachiji Dachi>

Gojushio_Sho_2_L1 " "
Gojushio_Sho_2_L2 " "

Gojushio_Sho_3_L1 Jodan <<Tate Uraken Uchi>><Uraken>
Gojushio_Sho_3_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_4_L1 " "
Gojushio_Sho_4_L2 " "

Gojushio_Sho_5_L1 <Kakiwake Uke>
Gojushio_Sho_5_L2 Hidari <Kokutsu Dachi>

Gojushio_Sho_6_L1 " "
Gojushio_Sho_6_L2 " "

Gojushio_Sho_7_L1 " "
Gojushio_Sho_7_L2 " "

Gojushio_Sho_8_L1 <Kakiwake Uke>
Gojushio_Sho_8_L2 Migi <Kokutsu Dachi>

Gojushio_Sho_9_L1 " "
Gojushio_Sho_9_L2 " "

Gojushio_Sho_10_L1 <Tate Shuto Uke>
Gojushio_Sho_10_L2 Hidari <Zenkutsu Dachi>

Gojushio_Sho_11_L1 Gyaku <Zuki>
Gojushio_Sho_11_L2 Hidari <Zenkutsu Dachi>

Gojushio_Sho_12_L1 <Zuki>
Gojushio_Sho_12_L2 Hidari <Zenkutsu Dachi>

Gojushio_Sho_13_L1 " "
Gojushio_Sho_13_L2 Migi <Mae Geri>

Gojushio_Sho_14_L1 <<Oi Zuki>><Zuki>
Gojushio_Sho_14_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_15_L1 " "
Gojushio_Sho_15_L2 " "

Gojushio_Sho_16_L1 <Tate Shuto Uke>
Gojushio_Sho_16_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_17_L1 Gyaku <Zuki>
Gojushio_Sho_17_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_18_L1 <Zuki>
Gojushio_Sho_18_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_19_L1 " "
Gojushio_Sho_19_L2 Hidari <Mae Geri>

Gojushio_Sho_20_L1 <<Oi Zuki>><Zuki>
Gojushio_Sho_20_L2 Hidari <Zenkutsu Dachi>

Gojushio_Sho_21_L1 " "
Gojushio_Sho_21_L2 " "

Gojushio_Sho_22_L1 Jodan <<Tate Empi Uchi>><Age Empi Uchi>
Gojushio_Sho_22_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_23_L1 " "
Gojushio_Sho_23_L2 " "

Gojushio_Sho_24_L1 Gyaku Yoko <<Shuto Uke>><Shuto>
Gojushio_Sho_24_L2 Hidari <Kokutsu Dachi>

Gojushio_Sho_25_L1 Gedan <<Shuto Barai>><Shuto> - Gyaku <<Haishu Uke>><Haishu>
Gojushio_Sho_25_L2 Hidari <Kokutsu Dachi>

Gojushio_Sho_26_L1 <<Tate Nukite>><Nukite>
Gojushio_Sho_26_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_27_L1 Gyaku <<Tate Nukite>><Nukite>
Gojushio_Sho_27_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_28_L1 <<Tate Nukite>><Nukite>
Gojushio_Sho_28_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_29_L1 " "
Gojushio_Sho_29_L2 " "

Gojushio_Sho_30_L1 Gyaku Yoko <<Shuto Uke>><Shuto>
Gojushio_Sho_30_L2 Hidari <Kokutsu Dachi>

Gojushio_Sho_31_L1 Gedan <<Shuto Barai>><Shuto> - Gyaku <<Haishu Uke>><Haishu>
Gojushio_Sho_31_L2 Hidari <Kokutsu Dachi>

Gojushio_Sho_32_L1 " "
Gojushio_Sho_32_L2 " "

Gojushio_Sho_33_L1 <<Tate Nukite>><Nukite>
Gojushio_Sho_33_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_34_L1 Gyaku <<Tate Nukite>><Nukite>
Gojushio_Sho_34_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_35_L1 <<Tate Nukite>><Nukite>
Gojushio_Sho_35_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_36_L1 " "
Gojushio_Sho_36_L2 " "

Gojushio_Sho_37_L1 Hidari Gedan <<Haito Uke>><Haito> - Migi Gedan <<Shuto Uke>><Shuto>
Gojushio_Sho_37_L2 <Kiba Dachi>

Gojushio_Sho_38_L1 " "
Gojushio_Sho_38_L2 Migi Yoko <<Kosa Dachi>><Kake Dachi>

Gojushio_Sho_39_L1 " "
Gojushio_Sho_39_L2 Hidari <Fumikomi>

Gojushio_Sho_40_L1 Hidari <Koshi Gamae>
Gojushio_Sho_40_L2 <Kiba Dachi>

Gojushio_Sho_41_L1 Hidari Gedan <<Shuto Uke>><Shuto> - Migi Gedan <<Haito Uke>><Haito>
Gojushio_Sho_41_L2 <Kiba Dachi>

Gojushio_Sho_42_L1 " "
Gojushio_Sho_42_L2 Hidari Yoko <<Kosa Dachi>><Kake Dachi>

Gojushio_Sho_43_L1 " "
Gojushio_Sho_43_L2 Migi <Fumikomi>

Gojushio_Sho_44_L1 Migi <Koshi Gamae>
Gojushio_Sho_44_L2 <Kiba Dachi>

Gojushio_Sho_45_L1 " "
Gojushio_Sho_45_L2 " "

Gojushio_Sho_46_L1 Gyaku Yoko <<Shuto Uke>><Shuto>
Gojushio_Sho_46_L2 Hidari <Kokutsu Dachi>

Gojushio_Sho_47_L1 Gedan <<Shuto Barai>><Shuto> - Gyaku <<Haishu Uke>><Haishu>
Gojushio_Sho_47_L2 Hidari <Kokutsu Dachi>

Gojushio_Sho_48_L1 <<Tate Nukite>><Nukite>
Gojushio_Sho_48_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_49_L1 Gyaku <<Tate Nukite>><Nukite>
Gojushio_Sho_49_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_50_L1 <<Tate Nukite>><Nukite>
Gojushio_Sho_50_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_51_L1 " "
Gojushio_Sho_51_L2 " "

Gojushio_Sho_52_L1 " "
Gojushio_Sho_52_L2 " "

Gojushio_Sho_53_L1 Gyaku Jodan Soto <<Shuto Uchi>><Shuto>
Gojushio_Sho_53_L2 Hidari <Zenkutsu Dachi>

Gojushio_Sho_54_L1 Jodan Uchi <<Shuto Uke>><Shuto>
Gojushio_Sho_54_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_55_L1 " "
Gojushio_Sho_55_L2 " "

Gojushio_Sho_56_L1 Gyaku Jodan Soto <<Shuto Uchi>><Shuto>
Gojushio_Sho_56_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_57_L1 " "
Gojushio_Sho_57_L2 " "

Gojushio_Sho_58_L1 Jodan Uchi <<Shuto Uke>><Shuto>
Gojushio_Sho_58_L2 Hidari <Zenkutsu Dachi>

Gojushio_Sho_59_L1 " "
Gojushio_Sho_59_L2 " "

Gojushio_Sho_60_L1 Gyaku <Uchi Uke>
Gojushio_Sho_60_L2 Hidari <Zenkutsu Dachi>

Gojushio_Sho_61_L1 " "
Gojushio_Sho_61_L2 Migi <Mae Geri>

Gojushio_Sho_62_L1 " "
Gojushio_Sho_62_L2 " "

Gojushio_Sho_63_L1 Jodan <Soto Uke> - Gyaku Gedan <Zuki>
Gojushio_Sho_63_L2 Migi <<Kosa Dachi>><Kake Dachi>

Gojushio_Sho_64_L1 " "
Gojushio_Sho_64_L2 " "

Gojushio_Sho_65_L1 Gyaku Ushiro <Gedan Barai>
Gojushio_Sho_65_L2 Hidari <Zenkutsu Dachi>

Gojushio_Sho_66_L1 Gyaku Yoko <<Shuto Uke>><Shuto>
Gojushio_Sho_66_L2 Hidari <Kokutsu Dachi>

Gojushio_Sho_67_L1 Gedan <<Shuto Barai>><Shuto> - Gyaku <<Haishu Uke>><Haishu>
Gojushio_Sho_67_L2 Hidari <Kokutsu Dachi>

Gojushio_Sho_68_L1 <<Tate Nukite>><Nukite>
Gojushio_Sho_68_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_69_L1 Gyaku <<Tate Nukite>><Nukite>
Gojushio_Sho_69_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_70_L1 <<Tate Nukite>><Nukite>
Gojushio_Sho_70_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_71_L1 " "
Gojushio_Sho_71_L2 " "

Gojushio_Sho_72_L1 Hidari Gedan <<Haito Uke>><Haito> - Migi Gedan <<Shuto Uke>><Shuto>
Gojushio_Sho_72_L2 <Kiba Dachi>

Gojushio_Sho_73_L1 " "
Gojushio_Sho_73_L2 Migi Yoko <<Kosa Dachi>><Kake Dachi>

Gojushio_Sho_74_L1 " "
Gojushio_Sho_74_L2 Hidari <Fumikomi>

Gojushio_Sho_75_L1 Hidari <Tate Shuto Uke>
Gojushio_Sho_75_L2 <Kiba Dachi>

Gojushio_Sho_76_L1 Migi <Zuki>
Gojushio_Sho_76_L2 <Kiba Dachi>

Gojushio_Sho_77_L1 " "
Gojushio_Sho_77_L2 " "

Gojushio_Sho_78_L1 Hidari Gedan <<Shuto Uke>><Shuto> - Migi Gedan <<Haito Uke>><Haito>
Gojushio_Sho_78_L2 <Kiba Dachi>

Gojushio_Sho_79_L1 " "
Gojushio_Sho_79_L2 Hidari Yoko <<Kosa Dachi>><Kake Dachi>

Gojushio_Sho_80_L1 " "
Gojushio_Sho_80_L2 Migi <Fumikomi>

Gojushio_Sho_81_L1 Hidari <Tate Shuto Uke>
Gojushio_Sho_81_L2 <Kiba Dachi>

Gojushio_Sho_82_L1 Migi <Zuki>
Gojushio_Sho_82_L2 <Kiba Dachi>

Gojushio_Sho_83_L1 " "
Gojushio_Sho_83_L2 " "

Gojushio_Sho_84_L1 <<Tate Uraken>><Uraken> Uchi
Gojushio_Sho_84_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_85_L1 " "
Gojushio_Sho_85_L2 " "

Gojushio_Sho_86_L1 " "
Gojushio_Sho_86_L2 " "

Gojushio_Sho_87_L1 Migi Yoko <<Tetsui Uchi>><Tetsui>
Gojushio_Sho_87_L2 <Kiba Dachi>

Gojushio_Sho_88_L1 <<<Oi Zuki>><Zuki>><Zuki>
Gojushio_Sho_88_L2 Migi <Zenkutsu Dachi>

Gojushio_Sho_89_L1 " "
Gojushio_Sho_89_L2 " "

Gojushio_Sho_90_L1 Morote <<Age Zuki>><Zuki>
Gojushio_Sho_90_L2 <Hachiji Dachi>

Gojushio_Sho_91_L1 Morote Chudan Ushiro <<Tetsui Uchi>><Tetsui>
Gojushio_Sho_91_L2 <Hachiji Dachi>

Gojushio_Sho_92_L1 " "
Gojushio_Sho_92_L2 " "

Gojushio_Sho_93_L1 " "
Gojushio_Sho_93_L2 Hidari <Zenkutsu Dachi>

Gojushio_Sho_94_L1 Morote Gedan <<Shuto Nagashi Uke>><Shuto Uke>
Gojushio_Sho_94_L2 Migi <Neko Ashi Dachi>

Gojushio_Sho_95_L1 Morote Chudan <<Keito Uke>><Keito>
Gojushio_Sho_95_L2 Migi <Neko Ashi Dachi>

Gojushio_Sho_96_L1 Morote Chudan <<Seiryuto Uke>><Seiryuto>
Gojushio_Sho_96_L2 Migi <Neko Ashi Dachi>

Gojushio_Sho_97_L1 " "
Gojushio_Sho_97_L2 " "

Gojushio_Sho_98_L1 Gyaku Yoko <<Shuto Uke>><Shuto>
Gojushio_Sho_98_L2 Hidari <Kokutsu Dachi>

Gojushio_Sho_99_L1 Yoi
Gojushio_Sho_99_L2 <Hachiji Dachi>
`;