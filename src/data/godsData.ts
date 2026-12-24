import type { God, Song } from '../types/god';

/**
 * Converts a relative path inside `public/Songs + lrc/` into a properly
 * percent-encoded URL so spaces, `+`, apostrophes, and Tamil/Unicode
 * characters load reliably in every browser and static host.
 */
function localMedia(relPath: string): string {
  const full = `Songs + lrc/${relPath}`;
  return `/${full.split('/').map(encodeURIComponent).join('/')}`;
}

export const DEFAULT_BG_TABURA_URL = localMedia('BG_Tabura.mp3');
export const DEFAULT_BG_HARMONIUM_URL = localMedia('BG_Harmonium.mp3');

export const DEFAULT_GODS: God[] = [
  {
    id: '1',
    name: 'Ganesh',
    imageSrc: '/images/gods/ganesh.jpg',
    introVideoUrl: localMedia('ganesa/ganesh_intro.mp4'),
    rawBgSrc: '/images/bg/ganesh.jpg',
    songs: [
      {
        id: '1_1',
        title: 'Ganesa Stavam',
        audioUrl: localMedia('ganesa/ganesa stavam/1-13_final.mp3'),
        lrcUrl: localMedia('ganesa/ganesa stavam/ஸ்ரீ_க_ணபதி_ஸ்தவம்.lrc'),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: '1_2',
        title: 'Ganesa Bhujangam',
        audioUrl: localMedia(
          'ganesa/genesa bhujangam/ganesa_bhujngam_full.mp3'
        ),
        lrcUrl: localMedia(
          'ganesa/genesa bhujangam/ஸ்ரீக_ணேஶபு_ஜங்க_ம்.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
    ],
  },
  {
    id: '3',
    name: 'Vishnu',
    imageSrc: '/images/gods/vishnu.jpg',
    introVideoUrl: null,
    rawBgSrc: '/images/bg/vishnu.jpg',
    songs: [
      {
        id: '3_1',
        title: 'Vishnu Sahasranaamam',
        isFolder: true,
        bgAssetPath: 'BG_Harmonium.mp3',
        bgUrl: DEFAULT_BG_HARMONIUM_URL,
        subSongs: [
          {
            id: 'vis_1',
            title: 'VSN 1 Poorvabhagam (பூர்வ பாகம்)',
            audioUrl: localMedia(
              'shri Vishnu/Vishnu Sahasranaamam/VSN 1 Poorvabhagam (பூர்வ பாகம்)/vis_1_1-22.mp3'
            ),
            lrcUrl: localMedia(
              'shri Vishnu/Vishnu Sahasranaamam/VSN 1 Poorvabhagam (பூர்வ பாகம்)/vis_1_1-22.lrc'
            ),
            bgAssetPath: 'BG_Harmonium.mp3',
            bgUrl: DEFAULT_BG_HARMONIUM_URL,
          },
          {
            id: 'vis_2',
            title: 'VSN 2 Purva nyasaha (பூர்வ ந்யாசஹ)',
            audioUrl: localMedia(
              'shri Vishnu/Vishnu Sahasranaamam/VSN 2 Purva nyasaha  (பூர்வ ந்யாசஹ)/vis_2_Purva_nyasaha.mp3'
            ),
            lrcUrl: localMedia(
              'shri Vishnu/Vishnu Sahasranaamam/VSN 2 Purva nyasaha  (பூர்வ ந்யாசஹ)/vis_2_Purva_nyasaha.lrc'
            ),
            bgAssetPath: 'BG_Harmonium.mp3',
            bgUrl: DEFAULT_BG_HARMONIUM_URL,
          },
          {
            id: 'vis_3',
            title: 'VSN 3 Dhyanam (த்யானம்)',
            audioUrl: localMedia(
              'shri Vishnu/Vishnu Sahasranaamam/VSN 3 Dhyanam (த்யானம்)/vis_3_DhyAnam_1_8.mp3'
            ),
            lrcUrl: localMedia(
              'shri Vishnu/Vishnu Sahasranaamam/VSN 3 Dhyanam (த்யானம்)/vis_3_DhyAnam_1_8.lrc'
            ),
            bgAssetPath: 'BG_Harmonium.mp3',
            bgUrl: DEFAULT_BG_HARMONIUM_URL,
          },
          {
            id: 'vis_4',
            title: 'VSN 4 Stotram (ஸ்தோத்திரம்) 1-30',
            audioUrl: localMedia(
              'shri Vishnu/Vishnu Sahasranaamam/VSN 4 Stotram (ஸ்தோத்திரம்) 1-30/vis_4_DhyAnam_1-30.mp3'
            ),
            lrcUrl: localMedia(
              'shri Vishnu/Vishnu Sahasranaamam/VSN 4 Stotram (ஸ்தோத்திரம்) 1-30/vis_4_DhyAnam_1-30.lrc'
            ),
            bgAssetPath: 'BG_Harmonium.mp3',
            bgUrl: DEFAULT_BG_HARMONIUM_URL,
          },
          {
            id: 'vis_5',
            title: 'VSN 5 Stotram (ஸ்தோத்திரம்) 31-60',
            audioUrl: localMedia(
              'shri Vishnu/Vishnu Sahasranaamam/VSN 5 Stotram (ஸ்தோத்திரம்) 31-60/vis_5_DhyAnam_31-60.mp3'
            ),
            lrcUrl: localMedia(
              'shri Vishnu/Vishnu Sahasranaamam/VSN 5 Stotram (ஸ்தோத்திரம்) 31-60/vis_5_DhyAnam_31-60.lrc'
            ),
            bgAssetPath: 'BG_Harmonium.mp3',
            bgUrl: DEFAULT_BG_HARMONIUM_URL,
          },
          {
            id: 'vis_6',
            title: 'VSN 6 Stotram (ஸ்தோத்திரம்) 61-90',
            audioUrl: localMedia(
              'shri Vishnu/Vishnu Sahasranaamam/VSN 6 Stotram (ஸ்தோத்திரம்)  61-90/vis_6_DhyAnam_61-90.mp3'
            ),
            lrcUrl: localMedia(
              'shri Vishnu/Vishnu Sahasranaamam/VSN 6 Stotram (ஸ்தோத்திரம்)  61-90/vis_6_DhyAnam_61-90.lrc'
            ),
            bgAssetPath: 'BG_Harmonium.mp3',
            bgUrl: DEFAULT_BG_HARMONIUM_URL,
          },
          {
            id: 'vis_7',
            title: 'VSN 7 Stotram (ஸ்தோத்திரம்) 91-108',
            audioUrl: localMedia(
              'shri Vishnu/Vishnu Sahasranaamam/VSN 7 Stotram (ஸ்தோத்திரம்) 91-108/vis_7_DhyAnam_91-108.mp3'
            ),
            lrcUrl: localMedia(
              'shri Vishnu/Vishnu Sahasranaamam/VSN 7 Stotram (ஸ்தோத்திரம்) 91-108/vis_7_DhyAnam_91-108.lrc'
            ),
            bgAssetPath: 'BG_Harmonium.mp3',
            bgUrl: DEFAULT_BG_HARMONIUM_URL,
          },
          {
            id: 'vis_8',
            title: 'VSN 8 Phalashruthihi (பலஸ்துதிஹி) 1-22',
            audioUrl: localMedia(
              'shri Vishnu/Vishnu Sahasranaamam/VSN 8 Phalashruthihi (பலஸ்துதிஹி) 1-22/vis_8_palasti_1-22.mp3'
            ),
            lrcUrl: localMedia(
              'shri Vishnu/Vishnu Sahasranaamam/VSN 8 Phalashruthihi (பலஸ்துதிஹி) 1-22/vis_8_palasti_1-22.lrc'
            ),
            bgAssetPath: 'BG_Harmonium.mp3',
            bgUrl: DEFAULT_BG_HARMONIUM_URL,
          },
          {
            id: 'vis_9',
            title: 'VSN 9 Phalashruthihi (பலஸ்துதிஹி) 23-Last',
            audioUrl: localMedia(
              'shri Vishnu/Vishnu Sahasranaamam/VSN 9 Phalashruthihi (பலஸ்துதிஹி)  23-end/vis_9_palasti_23-Last.mp3'
            ),
            lrcUrl: localMedia(
              'shri Vishnu/Vishnu Sahasranaamam/VSN 9 Phalashruthihi (பலஸ்துதிஹி)  23-end/vis_9_palasti_23-Last.lrc'
            ),
            bgAssetPath: 'BG_Harmonium.mp3',
            bgUrl: DEFAULT_BG_HARMONIUM_URL,
          },
        ],
      },
    ],
  },
  {
    id: '4',
    name: 'Lakshmi',
    imageSrc: '/images/gods/lakshmi.jpg',
    introVideoUrl: null,
    rawBgSrc: '/images/bg/lakshami.jpg',
    songs: [
      {
        id: '4_1',
        title: 'கனகதாரா ஸ்தோத்திரம்',
        audioUrl: localMedia(
          'Lakshmi/கனகதாரா ஸ்தோத்திரம்/gangathara_astothram.mp3'
        ),
        lrcUrl: localMedia(
          'Lakshmi/கனகதாரா ஸ்தோத்திரம்/gangathara_astothram.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: '4_3',
        title: 'Mahalakshmi Ashtakam',
        audioUrl: localMedia(
          'Lakshmi/மஹாலக்ஷ்மி அஷ்டகம்/yes_மஹாலக்ஷ்மி_அஷ்டகம்_fnl.mp3'
        ),
        lrcUrl: localMedia(
          'Lakshmi/மஹாலக்ஷ்மி அஷ்டகம்/மஹாலக்ஷ்மி_அஷ்டகம்.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: '4_2',
        title: 'ஸ்ரீ மஹாலக்ஷ்மீ ஸுப்ரபாதம்',
        audioUrl: localMedia(
          'Lakshmi/ஸ்ரீ மஹாலக்ஷ்மீஸுப்ரபாதம்/ஸ்ரீமஹாலக்ஷ்மீஸுப்ரபாதம்.mp3'
        ),
        lrcUrl: localMedia(
          'Lakshmi/ஸ்ரீ மஹாலக்ஷ்மீஸுப்ரபாதம்/yes_ஸ்ரீமஹாலக்ஷ்மீஸுப்ரபாதம்.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
    ],
  },
  {
    id: '5',
    name: 'Saraswathi',
    imageSrc: '/images/gods/saraswathi.jpg',
    introVideoUrl: localMedia('saraswathi/Saraswathi_Introo.mp4'),
    rawBgSrc: '/images/bg/saraswathi.jpg',
    songs: [
      {
        id: '5_1',
        title: 'ஸரஸ்வதீ த்³வாத³ஶ நாம ஸ்தோத்ரம்',
        audioUrl: localMedia(
          'saraswathi/Saraswati Dwadasa Nama Stotram/Saraswati_Dwadasa_Nama_Stotram_mp3cut.net.mp3'
        ),
        lrcUrl: localMedia(
          'saraswathi/Saraswati Dwadasa Nama Stotram/Saraswati_Dwadasa_Nama_Stotram_mp3cut.net.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
    ],
  },
  {
    id: '6',
    name: 'Nama Sangeerthanam',
    imageSrc: '/images/gods/nama_sangeerthanam.webp',
    introVideoUrl: localMedia('Nama sangeerthanam/nama_intro.mp4'),
    rawBgSrc: '/images/bg/nama.jpg',
    songs: [
      {
        id: 'ns_1',
        title: 'அழகெல்லாம்',
        audioUrl: localMedia('Nama sangeerthanam/அழகெல்லாம்/alagu.mp3'),
        lrcUrl: localMedia('Nama sangeerthanam/அழகெல்லாம்/yes_alagu.lrc'),
        bgAssetPath: 'BG_Harmonium.mp3',
        bgUrl: DEFAULT_BG_HARMONIUM_URL,
      },
      {
        id: 'ns_2',
        title: 'ஹரி நாராயண',
        audioUrl: localMedia(
          'Nama sangeerthanam/ஹரி நாராயண/Hari_Narasyana_mp3cut.net.mp3'
        ),
        lrcUrl: localMedia(
          'Nama sangeerthanam/ஹரி நாராயண/yes_Hari_Narasyana_-.lrc'
        ),
        bgAssetPath: 'BG_Harmonium.mp3',
        bgUrl: DEFAULT_BG_HARMONIUM_URL,
      },
      {
        id: 'ns_3',
        title: 'ராதே கோன்சே',
        audioUrl: localMedia('Nama sangeerthanam/ராதே கோன்சே/Radhe_final.mp3'),
        lrcUrl: localMedia(
          'Nama sangeerthanam/ராதே கோன்சே/yes_Radhe_final_-_Copy.lrc'
        ),
        bgAssetPath: 'BG_Harmonium.mp3',
        bgUrl: DEFAULT_BG_HARMONIUM_URL,
      },
      {
        id: 'ns_4',
        title: 'நீரஜ தள நயன',
        audioUrl: localMedia(
          'Nama sangeerthanam/நீரஜ தள நயன/நீரஜ_தள_நயன-final.mp3'
        ),
        lrcUrl: localMedia(
          'Nama sangeerthanam/நீரஜ தள நயன/நீரஜ_தள_நயன-final.lrc'
        ),
        bgAssetPath: 'BG_Harmonium.mp3',
        bgUrl: DEFAULT_BG_HARMONIUM_URL,
      },
      {
        id: 'ns_5',
        title: 'ப்ருந்தாவனமே',
        audioUrl: localMedia(
          'Nama sangeerthanam/ப்ருந்தாவனமே/பருந்தாவனமே_mp3cut.net.mp3'
        ),
        lrcUrl: localMedia(
          'Nama sangeerthanam/ப்ருந்தாவனமே/yes_பருந்தாவனமே_-.lrc'
        ),
        bgAssetPath: 'BG_Harmonium.mp3',
        bgUrl: DEFAULT_BG_HARMONIUM_URL,
      },
      {
        id: 'ns_6',
        title: 'தவம் இருந்தாலும்',
        audioUrl: localMedia(
          'Nama sangeerthanam/தவம் இருந்தாலும்/தவம்_இருந்தாலும்_mp3cut.net.mp3'
        ),
        lrcUrl: localMedia(
          'Nama sangeerthanam/தவம் இருந்தாலும்/yes_தவம்_இருந்தாலும்.lrc'
        ),
        bgAssetPath: 'BG_Harmonium.mp3',
        bgUrl: DEFAULT_BG_HARMONIUM_URL,
      },
      {
        id: 'ns_7',
        title: 'தாசாச்சி சம்பதி',
        audioUrl: localMedia(
          'Nama sangeerthanam/தாசாச்சி சம்பதி/தாசாச்சி_சம்பதி_mp3cut.net.mp3'
        ),
        lrcUrl: localMedia(
          'Nama sangeerthanam/தாசாச்சி சம்பதி/தாசாச்சி_சம்பதி.lrc'
        ),
        bgAssetPath: 'BG_Harmonium.mp3',
        bgUrl: DEFAULT_BG_HARMONIUM_URL,
      },
      {
        id: 'ns_8',
        title: 'விறல்மார னைந்து',
        audioUrl: localMedia(
          'Nama sangeerthanam/விறல்மார னைந்து/viral_maral_mp3cut.net.mp3'
        ),
        lrcUrl: localMedia(
          'Nama sangeerthanam/விறல்மார னைந்து/viral_maral_-yes.lrc'
        ),
        bgAssetPath: 'BG_Harmonium.mp3',
        bgUrl: DEFAULT_BG_HARMONIUM_URL,
      },
      {
        id: 'ns_9',
        title: 'காயியே கணபதி ஜக',
        audioUrl: localMedia(
          'Nama sangeerthanam/காயியே கணபதி ஜக/Gayu_Ganapathi_mp3cut.net.mp3'
        ),
        lrcUrl: localMedia(
          'Nama sangeerthanam/காயியே கணபதி ஜக/yes_Gayu_Ganapathi_mp3cut.net_-.lrc'
        ),
        bgAssetPath: 'BG_Harmonium.mp3',
        bgUrl: DEFAULT_BG_HARMONIUM_URL,
      },
    ],
  },
  {
    id: '7',
    name: 'Ashtakam',
    imageSrc: '/images/gods/ashtakam.jpg',
    introVideoUrl: null,
    rawBgSrc: '/images/bg/ashtagam.jpg',
    songs: [
      {
        id: 'ash_1',
        title: 'அச்யுதாஷ்டகம்',
        audioUrl: localMedia(
          'Ashtakam-அஷ்டகம்/அச்யுதாஷ்டகம்/அச்யுதாஷ்டகம்.mp3'
        ),
        lrcUrl: localMedia(
          'Ashtakam-அஷ்டகம்/அச்யுதாஷ்டகம்/yes_அச்யுதாஷ்டகம்.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: 'ash_2',
        title: 'தோடகாஷ்டகம்',
        audioUrl: localMedia(
          'Ashtakam-அஷ்டகம்/தோடகாஷ்டகம்/தோடகாஷ்டகம்.mp3'
        ),
        lrcUrl: localMedia(
          'Ashtakam-அஷ்டகம்/தோடகாஷ்டகம்/yes_தோடகாஷ்டகம்.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: 'ash_3',
        title: 'ஶ்ரீமதுராஷ்டகம்',
        audioUrl: localMedia(
          'Ashtakam-அஷ்டகம்/ஶ்ரீமதுராஷ்டகம்/ஶ்ரீமதுராஷ்டகம்_fnl.mp3'
        ),
        lrcUrl: localMedia(
          'Ashtakam-அஷ்டகம்/ஶ்ரீமதுராஷ்டகம்/yes_ஶ்ரீமதுராஷ்டகம்.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: 'ash_4',
        title: 'விஶ்வநாதா²ஷ்டகம்',
        audioUrl: localMedia(
          'Ashtakam-அஷ்டகம்/விஶ்வநாதா²ஷ்டகம்/விஶ்வநாதா_ஷ்டகம்_fnl.mp3'
        ),
        lrcUrl: localMedia(
          'Ashtakam-அஷ்டகம்/விஶ்வநாதா²ஷ்டகம்/yes_விஶ்வநாதா_ஷ்டகம்.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: 'ash_5',
        title: 'கால பைரவ அஷ்டகம்',
        audioUrl: localMedia(
          'Ashtakam-அஷ்டகம்/கால பைரவ அஷ்டகம்/Kalabairava_ashtakam_fnl.com.mp3'
        ),
        lrcUrl: localMedia(
          'Ashtakam-அஷ்டகம்/கால பைரவ அஷ்டகம்/yes_Kalabairava_ashtakam_fnl.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: 'ash_6',
        title: 'ஶ்ரீஸுப்³ரஹ்மண்யபு⁴ஜங்க³ம்',
        audioUrl: localMedia(
          'Ashtakam-அஷ்டகம்/ஶ்ரீஸுப்³ரஹ்மண்யபு⁴ஜங்க³ம்/ஶ்ரீஸுப்_ரஹ்மண்யபு_ஜங்க_ம்.mp3'
        ),
        lrcUrl: localMedia(
          'Ashtakam-அஷ்டகம்/ஶ்ரீஸுப்³ரஹ்மண்யபு⁴ஜங்க³ம்/yes_ஶ்ரீஸுப்_ரஹ்மண்யபு_ஜங்க_ம்.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: 'ash_7',
        title: 'நவரத்ன மா லிகா ஸ்தோத்ரம்',
        audioUrl: localMedia(
          'Ashtakam-அஷ்டகம்/நவரத்ன மா லிகா ஸ்தோத்ரம்/நவரத்ன_மாலிகா_ஸ்தோத்ரம்_mp3cut.net.mp3'
        ),
        lrcUrl: localMedia(
          'Ashtakam-அஷ்டகம்/நவரத்ன மா லிகா ஸ்தோத்ரம்/நவரத்ன_மாலிகா_ஸ்தோத்ரம்.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: 'ash_8',
        title: 'ஶ்ரீ ஸ்தவம்',
        audioUrl: localMedia('Ashtakam-அஷ்டகம்/ஶ்ரீ ஸ்தவம்/ஶ்ரீ_ஸ்தவம்.mp3'),
        lrcUrl: localMedia('Ashtakam-அஷ்டகம்/ஶ்ரீ ஸ்தவம்/yes_ஶ்ரீ_ஸ்தவம்.lrc'),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: 'ash_9',
        title: 'ஸ்ரீரங்கநாத² அஷ்டகம்',
        audioUrl: localMedia(
          'Ashtakam-அஷ்டகம்/ஸ்ரீரங்கநாத² அஷ்டகம்/ஸ்ரீரங்கநாத_அஷ்டகம்.mp3'
        ),
        lrcUrl: localMedia(
          'Ashtakam-அஷ்டகம்/ஸ்ரீரங்கநாத² அஷ்டகம்/ஸ்ரீரங்கநாத_அஷ்டகம்.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: 'ash_10',
        title: 'இந்த்³ராக்ஷீஸ்தோத்ரம்',
        audioUrl: localMedia(
          'Ashtakam-அஷ்டகம்/இந்த்³ராக்ஷீஸ்தோத்ரம்/yesx_இந்த்_ராக்ஷீஸ்தோத்ரம்_fnl.mp3'
        ),
        lrcUrl: localMedia(
          'Ashtakam-அஷ்டகம்/இந்த்³ராக்ஷீஸ்தோத்ரம்/இந்த்ராக்ஷீஸ்தோத்ரம்.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: 'ash_11',
        title: 'ஸ்ரீ தாமோதராஷ்டகம்',
        audioUrl: localMedia(
          'Ashtakam-அஷ்டகம்/ஸ்ரீ தாமோதராஷ்டகம்/ஸ்ரீ_தாமோதராஷ்டகம்_fnl.mp3'
        ),
        lrcUrl: localMedia(
          'Ashtakam-அஷ்டகம்/ஸ்ரீ தாமோதராஷ்டகம்/yes_ஸ்ரீ_தாமோதராஷ்டகம்.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
    ],
  },
  {
    id: '8',
    name: 'Narasimha',
    imageSrc: '/images/gods/narasimha.jpg',
    imageUrl: localMedia('Nrusimha/image_48b9f93c.jpg'),
    introVideoUrl: localMedia('Nrusimha/intro_video.mp4'),
    songs: [
      {
        id: 'nar_1',
        title: 'ஶ்ரீ ந்ருஸிம்ஹ ப்ரபத்தி',
        audioUrl: localMedia(
          'Nrusimha/ஸ்ரீ ந்ருஸிம்ஹ ப்ரபத்தி/ஶ்ரீ_ந்ருஸிம்ஹ_ப்ரபத்தி_mp3cut.net.mp3'
        ),
        lrcUrl: localMedia(
          'Nrusimha/ஸ்ரீ ந்ருஸிம்ஹ ப்ரபத்தி/yes_ஶ்ரீ_ந்ருஸிம்ஹ_ப்ரபத்தி.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: 'nar_2',
        title: "ஸ்ரீ ரு'ணவிமோசந்ரு'ஸிம்ஹஸ்தோத்ரம்",
        audioUrl: localMedia(
          "Nrusimha/ஸ்ரீ ரு'ணவிமோசந்ரு'ஸிம்ஹஸ்தோத்ரம்/ஸ்ரீ_ரு_ணவிமோசந்ரு_ஸிம்ஹஸ்தோத்ரம்_mp3cut.net.mp3"
        ),
        lrcUrl: localMedia(
          "Nrusimha/ஸ்ரீ ரு'ணவிமோசந்ரு'ஸிம்ஹஸ்தோத்ரம்/ஸ்ரீ_ரு_ணவிமோசந்ரு_ஸிம்ஹஸ்தோத்ரம்.lrc"
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: 'nar_3',
        title: 'ஸ்ரீ மந்த்ரராஜபத₃ஸ்தோத்ரம்',
        audioUrl: localMedia(
          'Nrusimha/ஸ்ரீ மந்த்ரராஜபத₃ஸ்தோத்ரம்/ஸ்ரீ_மந்த்ரராஜபத_ஸ்தோத்ரம்.mp3'
        ),
        lrcUrl: localMedia(
          'Nrusimha/ஸ்ரீ மந்த்ரராஜபத₃ஸ்தோத்ரம்/ஸ்ரீ_மந்த்ரராஜபத_ஸ்தோத்ரம்.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: 'nar_4',
        title: 'ஶ்ரீந்ரு’ஸிம்ஹாஷ்டகம்',
        audioUrl: localMedia(
          'Nrusimha/ஶ்ரீந்ரு’ஸிம்ஹாஷ்டகம்/ஶ்ரீந்ரு_ஸிம்ஹாஷ்டகம்_fnl.mp3'
        ),
        lrcUrl: localMedia(
          'Nrusimha/ஶ்ரீந்ரு’ஸிம்ஹாஷ்டகம்/yes_ஶ்ரீந்ரு_ஸிம்ஹாஷ்டகம்.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: 'nar_5',
        title: 'ஶ்ரீலக்ஷ்மீந்ரு’ஸிம்ஹ கராவலம்ப₃',
        audioUrl: localMedia(
          'Nrusimha/ஶ்ரீலக்ஷ்மீந்ரு’ஸிம்ஹ கராவலம்ப₃/ஶ்ரீலக்ஷ்மீந்ரு_ஸிம்ஹ_கராவலம்ப_fnl.mp3'
        ),
        lrcUrl: localMedia(
          'Nrusimha/ஶ்ரீலக்ஷ்மீந்ரு’ஸிம்ஹ கராவலம்ப₃/yes_ஶ்ரீலக்ஷ்மீந்ரு_ஸிம்ஹ_கராவலம்ப_fnl.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: 'nar_6',
        title: 'ஸ்ரீ ந்ருஸிம்ஹ ம்ருத்யுஞ்ஜய ஸ்தோத்ரம்',
        audioUrl: localMedia(
          'Nrusimha/ஸ்ரீ ந்ருஸிம்ஹ ம்ருத்யுஞ்ஜய ஸ்தோத்ரம்/yes_ஸ்ரீ_ந்ருஸிம்ஹ_ம்ருத்யுஞ்ஜய_ஸ்தோத்ரம்.mp3'
        ),
        lrcUrl: localMedia(
          'Nrusimha/ஸ்ரீ ந்ருஸிம்ஹ ம்ருத்யுஞ்ஜய ஸ்தோத்ரம்/ஸ்ரீ_ந்ருஸிம்ஹ_ம்ருத்யுஞ்ஜய_ஸ்தோத்ரம்.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: 'nar_7',
        title: 'ஸ்ரீ லக்ஷ்மீந்ருஸிம்ஹ ஸஹஸ்ரநாம்',
        audioUrl: localMedia(
          'Nrusimha/ஸ்ரீ லக்ஷ்மீந்ருஸிம்ஹ ஸஹஸ்ரநாம்/ஸ்ரீ_லக்ஷ்மீந்ருஸிம்ஹ_ஸஹஸ்ரநாம்_fnl.mp3'
        ),
        lrcUrl: localMedia(
          'Nrusimha/ஸ்ரீ லக்ஷ்மீந்ருஸிம்ஹ ஸஹஸ்ரநாம்/yes_ஸ்ரீ_லக்ஷ்மீந்ருஸிம்ஹ_ஸஹஸ்ரநாம்.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
    ],
  },
  {
    id: '9',
    name: 'Ramanujar',
    imageSrc: '/images/gods/ramanuja.jpg',
    imageUrl: localMedia('Ramanujar/image_as.jpg'),
    introVideoUrl: null,
    songs: [
      {
        id: 'ram_1',
        title: 'தா₄டீ பஞ்சகம்',
        audioUrl: localMedia('Ramanujar/தா₄டீ பஞ்சகம்/தா_டீ_பஞ்சகம்.mp3'),
        lrcUrl: localMedia('Ramanujar/தா₄டீ பஞ்சகம்/yes_தா_டீ_பஞ்சகம்_-.lrc'),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
      {
        id: 'ram_2',
        title: 'ஸ்ரீ ராமாநுஜசதுஸ்லோகீ',
        audioUrl: localMedia(
          'Ramanujar/ஸ்ரீ ராமாநுஜசதுஸ்லோகீ/ஸ்ரீ_ராமாநுஜசதுஸ்லோகீ.mp3'
        ),
        lrcUrl: localMedia(
          'Ramanujar/ஸ்ரீ ராமாநுஜசதுஸ்லோகீ/yes_ஸ்ரீ_ராமாநுஜசதுஸ்லோகீ.lrc'
        ),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
    ],
  },
  {
    id: '10',
    name: 'திருப்பாவை',
    imageSrc: localMedia('திருப்பாவை/c63c2779-1285-484f-ac0c-e08fa9347528.png'),
    imageUrl: localMedia('திருப்பாவை/c63c2779-1285-484f-ac0c-e08fa9347528.png'),
    introVideoUrl: null,
    songs: [
      {
        id: 'tp_1',
        title: 'திருப்பாவை',
        audioUrl: localMedia('திருப்பாவை/fn திருப்பாவை/திருப்பாவை_full.mp3'),
        lrcUrl: localMedia('திருப்பாவை/fn திருப்பாவை/திருப்பாவை_fnl.lrc'),
        bgAssetPath: 'BG_Tabura.mp3',
        bgUrl: DEFAULT_BG_TABURA_URL,
      },
    ],
  },
];

export function collectAllPlayableSongs(gods: God[]): Song[] {
  const result: Song[] = [];
  const seen = new Set<string>();

  const walk = (song: Song) => {
    if (!song.isFolder && song.audioUrl && !seen.has(song.id)) {
      seen.add(song.id);
      result.push(song);
    }
    song.subSongs?.forEach(walk);
  };

  gods.forEach((g) => g.songs.forEach(walk));
  return result;
}

export function findSongAndPlaylist(
  god: God,
  songId: string
): { song: Song; playlist: Song[] } | null {
  const direct = god.songs.find((s) => s.id === songId);
  if (direct && !direct.isFolder) {
    return {
      song: direct,
      playlist: god.songs.filter((s) => !s.isFolder),
    };
  }

  for (const folder of god.songs) {
    const sub = folder.subSongs?.find((s) => s.id === songId);
    if (sub) {
      return {
        song: sub,
        playlist: folder.subSongs ?? [sub],
      };
    }
  }
  return null;
}

export function isVishnuGod(god: God): boolean {
  return (
    god.name.toLowerCase() === 'vishnu' ||
    god.id === '3' ||
    god.name.toLowerCase().includes('vishnu')
  );
}
