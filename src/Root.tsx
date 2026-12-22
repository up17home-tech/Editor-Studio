import { CalculateMetadataFunction, Composition } from "remotion";
import { GrowthXDemo, GX_TOTAL } from "./growthx/GrowthXDemo";
import { SATDemo, SAT_TOTAL } from "./srialak/SATDemo";
import { RudraIGDemo, RD_TOTAL } from "./rudra/RudraIGDemo";
import { Showreel, SR_TOTAL } from "./showreel/Showreel";
import { LPExplainer, LPX_TOTAL } from "./lpexplain/LPExplainer";
import { LPAvatarPromo, LPA_TOTAL } from "./lpavatar/LPAvatarPromo";
import { GXTalkDemo, DG_FRAMES } from "./growthx/GXTalkDemo";
import { AutomationReel } from "./reel/Reel";
import { OfferReel, OFFER_TOTAL_FRAMES } from "./offer/OfferReel";
import { HiringReel, HIRING_TOTAL_FRAMES } from "./hiring/HiringReel";
import { DKGStyleBA, DKG_BA_FRAMES, GymStyleBA, GYM_BA_FRAMES, DentStyleBA, DENT_BA_FRAMES, SkinStyleBA, SKIN_BA_FRAMES, ModelStyleBA, MODEL_BA_FRAMES, SongStyleBA, SONG_BA_FRAMES, GroomStyleBA, GROOM_BA_FRAMES } from "./refedit/StyleBA";
import { RawEditedReel, RAW_EDITED_FRAMES, TasteRawEdit, TASTE_RAW_EDIT_FRAMES } from "./refedit/RawEdited";
import { CosplayShort, COS_DEMO, cosMeta } from "./cosplay/CosplayShort";
import { StaffChallenge, scMeta, SCProps } from "./cosplay/StaffChallenge";
import staffProps from "./cosplay/staff.json";
import { WedProcess, WED_PROC_FRAMES } from "./wedproc/WedProcess";
import { DentStyle, DENT_STYLE_FRAMES } from "./dentstyle/DentStyle";
import { GymStyle, GYM_STYLE_FRAMES } from "./gymstyle/GymStyle";
import { DKGStyle, DKG_STYLE_FRAMES } from "./dkgstyle/DKGStyle";
import { RefBeforeAfter, refFrames } from "./refedit/RefBeforeAfter";
import { REF_PRESETS } from "./refedit/presets";
import { PDemoEditing, PDEMO_EDIT_FRAMES, PDemoWhatsApp, PDEMO_WA_FRAMES } from "./pdemo/PartnerDemos";
import { LeadPilotReel, LEADPILOT_TOTAL_FRAMES } from "./leadpilot/LeadPilotReel";
import {
  BEAT_FRAMES,
  FRAME_HEIGHT,
  FRAME_WIDTH,
  INTRO_FRAMES,
  OUTRO_FRAMES,
  RefTemplate,
} from "./template/Template";
import { CaptionedWithOutro, TOTAL_FRAMES as CAP_TOTAL } from "./captions/CaptionedClip";
import { DailyReel, dailyDefaults, calcDaily } from "./daily/DailyReel";
import { BrollWorkflow, BrollChat, BrollDashboard, BrollCalendar, BrollLeadJourney, BrollSalesTeam, BrollAgentCanvas } from "./broll/Broll";
import { ShowcaseReel, SHOWCASE_FRAMES } from "./showcase/ShowcaseReel";
import { ShowcaseAuto, showAutoDefaults, calcShowAuto } from "./showcase/ShowcaseAuto";
import { CityPointPromo, CITYPOINT_FRAMES } from "./citypoint/CityPointPromo";
import { LongVideo, longDefaults, calcLong } from "./long/LongVideo";
import content from "./template/content.json";
import { MVReel, MV_TOTAL } from "./makevision/MVReel";
import { LPOutro } from "./makevision/LPOutro";
import { LPInfoShort, LPInfoLong, shortTotal, longTotal } from "./lpinfo/LPInfo";
import { ListingSample, lsTotal } from "./makevision/ListingSample";
import { StickAnim, totalFrames as stickTotal } from "./stickanim/StickAnim";
import { StickAction, ACTION_FRAMES } from "./stickanim/StickAction";
import { BubbleWalker, BW_FRAMES } from "./stickanim/BubbleWalker";
import { MindDrop, MD_FRAMES } from "./stickanim/MindDrop";
import { Chhotu, CHHOTU_FRAMES } from "./stickanim/Chhotu";
import { EditTemplate, EditStylesShowcase, STYLES_SHOWCASE_FRAMES, DEFAULT_PROPS } from "./editkit/EditTemplate";
import { BehindText, BEHIND_FRAMES } from "./editkit/BehindText";
import { BarrettEdit, BARRETT_FRAMES } from "./editkit/BarrettEdit";
import { TeeEdit, TEE_FRAMES } from "./editkit/TeeEdit";
import { CinemaTour, CT_FRAMES } from "./u079/CinemaTour";
import { BrightTour, BT_FRAMES } from "./u477/BrightTour";
import { StackTour, StackTourDemo, ST_FRAMES } from "./u477/StackTour";
import { RefTour, RT_FRAMES } from "./u477/RefTour";
import { TasteTour, TT_FRAMES } from "./u477/TasteTour";
import { PoolTour, PT_FRAMES } from "./u499/PoolTour";
import { FxShowcase, FXS_FRAMES } from "./fx10/FxShowcase";
import { RedDynamic, RD_FRAMES } from "./aslan/RedDynamic";
import { DaqeReel, DQ_FRAMES, daqeDefaults } from "./daqe/DaqeReel";
import { SynapseEpisode, synapseMetadata } from "./synapse/Episode";
import { SAMPLE_EP } from "./synapse/sample";
import { SynapseThumb } from "./synapse/Thumb";
import { SynapseBanner } from "./synapse/Banner";
import { AIBriefCovers, AIBriefThumb } from "./aibrief/Thumb";
import { AIBrief, AIBriefShort, aiBriefMetadata, aiBriefShortMetadata } from "./aibrief/AIBrief";
import { SAMPLE_BRIEF } from "./aibrief/sample";
import { RawVsEdit, rveMetadata, RVE_BARRETT, RVE_TEE, RVE_BEHIND, RVE_KRATZ, RVE_DREAM } from "./editkit/RawVsEdit";
import { KratzReel, KRATZ_FRAMES } from "./editkit/KratzReel";
import { DreamHome, DREAM_FRAMES } from "./editkit/DreamHome";

const templateMetadata: CalculateMetadataFunction<Record<string, unknown>> = () => {
  return {
    durationInFrames: INTRO_FRAMES + content.chapters.length * BEAT_FRAMES + OUTRO_FRAMES,
    fps: 30,
    width: FRAME_WIDTH,
    height: FRAME_HEIGHT,
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="GrowthXDemo" component={GrowthXDemo} durationInFrames={GX_TOTAL} fps={30} width={1080} height={1920} />
      <Composition id="GXTalkDemo" component={GXTalkDemo} durationInFrames={DG_FRAMES} fps={24} width={1080} height={1920} />
      <Composition id="SATDemo" component={SATDemo} durationInFrames={SAT_TOTAL} fps={30} width={1080} height={1920} />
      <Composition id="RudraIGDemo" component={RudraIGDemo} durationInFrames={RD_TOTAL} fps={30} width={1080} height={1920} />
      <Composition id="CinemaTour" component={CinemaTour} durationInFrames={CT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BrightTour" component={BrightTour} durationInFrames={BT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="StackTour" component={StackTour} durationInFrames={ST_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="RefTour" component={RefTour} durationInFrames={RT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="TasteTour" component={TasteTour} durationInFrames={TT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="PoolTour" component={PoolTour} durationInFrames={PT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="FxShowcase" component={FxShowcase} durationInFrames={FXS_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="StackTourDemo" component={StackTourDemo} durationInFrames={150} fps={30} width={1080} height={1920} />
      <Composition id="RedDynamic" component={RedDynamic} durationInFrames={RD_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="DaqeReel" component={DaqeReel} durationInFrames={DQ_FRAMES} fps={30} width={1080} height={1920} defaultProps={daqeDefaults} />
      <Composition id="Showreel" component={Showreel} durationInFrames={SR_TOTAL} fps={30} width={1920} height={1080} />
      <Composition id="LPAvatarPromo" component={LPAvatarPromo} durationInFrames={LPA_TOTAL} fps={30} width={1080} height={1920} />
      <Composition id="LPExplainer" component={LPExplainer} durationInFrames={LPX_TOTAL} fps={30} width={1080} height={1920} />
      <Composition id="ListingSample" component={ListingSample} durationInFrames={lsTotal("alisa")} fps={30} width={1080} height={1920} defaultProps={{ variant: "alisa" }} />
      <Composition id="RealtorTemplate" component={ListingSample} durationInFrames={lsTotal("realtor")} fps={30} width={1080} height={1920} defaultProps={{ variant: "realtor" }} />
      {Array.from({ length: 10 }, (_, i) => (
        <Composition key={i} id={`LPInfo${i + 1}`} component={LPInfoShort} durationInFrames={shortTotal(i)} fps={30} width={1080} height={1920} defaultProps={{ vi: i }} />
      ))}
      <Composition id="LPInfoLong" component={LPInfoLong} durationInFrames={longTotal()} fps={30} width={1920} height={1080} />
      <Composition id="StickAnim" component={StickAnim} durationInFrames={stickTotal} fps={30} width={1080} height={1920} />
      <Composition id="StickAction" component={StickAction} durationInFrames={ACTION_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BubbleWalker" component={BubbleWalker} durationInFrames={BW_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="MindDrop" component={MindDrop} durationInFrames={MD_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Chhotu" component={Chhotu} durationInFrames={CHHOTU_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EditTemplate" component={EditTemplate} durationInFrames={Math.round(DEFAULT_PROPS.seconds * 30)} fps={30} width={1080} height={1920} defaultProps={DEFAULT_PROPS} calculateMetadata={({ props }) => ({ durationInFrames: Math.round(props.seconds * 30) })} />
      <Composition id="EditStylesShowcase" component={EditStylesShowcase} durationInFrames={STYLES_SHOWCASE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BehindText" component={BehindText} durationInFrames={BEHIND_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BarrettEdit" component={BarrettEdit} durationInFrames={BARRETT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="TeeEdit" component={TeeEdit} durationInFrames={TEE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="RveBarrett" component={RawVsEdit} defaultProps={RVE_BARRETT} calculateMetadata={rveMetadata} durationInFrames={600} fps={30} width={1080} height={1920} />
      <Composition id="RveTee" component={RawVsEdit} defaultProps={RVE_TEE} calculateMetadata={rveMetadata} durationInFrames={300} fps={30} width={1080} height={1920} />
      <Composition id="RveBehind" component={RawVsEdit} defaultProps={RVE_BEHIND} calculateMetadata={rveMetadata} durationInFrames={300} fps={30} width={1080} height={1920} />
      <Composition id="RveKratz" component={RawVsEdit} defaultProps={RVE_KRATZ} calculateMetadata={rveMetadata} durationInFrames={600} fps={30} width={1080} height={1920} />
      <Composition id="RveDream" component={RawVsEdit} defaultProps={RVE_DREAM} calculateMetadata={rveMetadata} durationInFrames={600} fps={30} width={1080} height={1920} />
      <Composition id="SynapseEpisode" component={SynapseEpisode} defaultProps={{ ep: SAMPLE_EP }} calculateMetadata={synapseMetadata} durationInFrames={900} fps={30} width={1920} height={1080} />
      <Composition id="SynapseThumb" component={SynapseThumb} defaultProps={{ ep: SAMPLE_EP, thumb: { set: "park", tod: "day", text: "HE FOUND A ROBOT", hero: { id: "max", act: "shocked", expr: "surprised" }, side: { id: "lily", act: "point", expr: "surprised" } } }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="AIBrief" component={AIBrief} defaultProps={{ brief: SAMPLE_BRIEF }} calculateMetadata={aiBriefMetadata} durationInFrames={900} fps={30} width={1920} height={1080} />
      <Composition id="AIBriefShort" component={AIBriefShort} defaultProps={{ brief: SAMPLE_BRIEF }} calculateMetadata={aiBriefShortMetadata} durationInFrames={900} fps={30} width={1080} height={1920} />
      <Composition id="AIBriefThumb" component={AIBriefThumb} defaultProps={{ brief: SAMPLE_BRIEF, thumb: SAMPLE_BRIEF.meta!.thumb }} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="AIBriefCovers" component={AIBriefCovers} defaultProps={{ covers: [{ title: "Claude Code talks", thumb: { text: "Claude Code talks", sub: "Code by voice" } }] }} calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, props.covers.length) })} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="SynapseBanner" component={SynapseBanner} durationInFrames={1} fps={30} width={2560} height={1440} />
      <Composition id="KratzReel" component={KratzReel} durationInFrames={KRATZ_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="KratzRaw" component={KratzReel} defaultProps={{ raw: true, clean: true }} durationInFrames={KRATZ_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="DreamHome" component={DreamHome} durationInFrames={DREAM_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="DreamRaw" component={DreamHome} defaultProps={{ raw: true, clean: true }} durationInFrames={DREAM_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="LPOutro" component={LPOutro} durationInFrames={30} fps={30} width={1080} height={1920} />
      <Composition id="MVReel" component={MVReel} durationInFrames={MV_TOTAL} fps={30} width={1080} height={1920} />
      <Composition id="CityPointPromo" component={CityPointPromo} durationInFrames={CITYPOINT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ShowcaseReel" component={ShowcaseReel} durationInFrames={SHOWCASE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ShowcaseAuto" component={ShowcaseAuto} durationInFrames={900} fps={30} width={1080} height={1920} defaultProps={showAutoDefaults} calculateMetadata={calcShowAuto} />
      <Composition id="LongVideo" component={LongVideo} durationInFrames={300} fps={30} width={1920} height={1080} defaultProps={longDefaults} calculateMetadata={calcLong} />
      <Composition id="DailyReel" component={DailyReel} durationInFrames={300} fps={30} width={1080} height={1920} defaultProps={dailyDefaults} calculateMetadata={calcDaily} />
      <Composition id="BrollAgentCanvas" component={BrollAgentCanvas} durationInFrames={300} fps={30} width={1080} height={1920} />
      <Composition id="BrollLeadJourney" component={BrollLeadJourney} durationInFrames={300} fps={30} width={1080} height={1920} />
      <Composition id="BrollSalesTeam" component={BrollSalesTeam} durationInFrames={300} fps={30} width={1080} height={1920} />
      <Composition id="BrollWorkflow" component={BrollWorkflow} durationInFrames={300} fps={30} width={1080} height={1920} />
      <Composition id="BrollChat" component={BrollChat} durationInFrames={300} fps={30} width={1080} height={1920} />
      <Composition id="BrollDashboard" component={BrollDashboard} durationInFrames={300} fps={30} width={1080} height={1920} />
      <Composition id="BrollCalendar" component={BrollCalendar} durationInFrames={300} fps={30} width={1080} height={1920} />
      <Composition id="CaptionedClip" component={CaptionedWithOutro} durationInFrames={CAP_TOTAL} fps={24} width={720} height={1280} />
      <Composition id="PDemoEditing" component={PDemoEditing} durationInFrames={PDEMO_EDIT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="PDemoWhatsApp" component={PDemoWhatsApp} durationInFrames={PDEMO_WA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="DKGStyleBA" component={DKGStyleBA} durationInFrames={DKG_BA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="GymStyleBA" component={GymStyleBA} durationInFrames={GYM_BA_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ hasFg: false }} />
      <Composition id="DentStyleBA" component={DentStyleBA} durationInFrames={DENT_BA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="SkinStyleBA" component={SkinStyleBA} durationInFrames={SKIN_BA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ModelStyleBA" component={ModelStyleBA} durationInFrames={MODEL_BA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="SongStyleBA" component={SongStyleBA} durationInFrames={SONG_BA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="GroomStyleBA" component={GroomStyleBA} durationInFrames={GROOM_BA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="RawEditedReel" component={RawEditedReel} durationInFrames={RAW_EDITED_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="TasteRawEdit" component={TasteRawEdit} durationInFrames={TASTE_RAW_EDIT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="WedProcess" component={WedProcess} durationInFrames={WED_PROC_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="CosplayShort" component={CosplayShort} durationInFrames={300} fps={30} width={1080} height={1920} defaultProps={COS_DEMO} calculateMetadata={cosMeta} />
      <Composition id="StaffChallenge" component={StaffChallenge} durationInFrames={300} fps={30} width={1080} height={1920} defaultProps={staffProps as SCProps} calculateMetadata={scMeta} />
      <Composition id="DentStyle" component={DentStyle} durationInFrames={DENT_STYLE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="GymStyle" component={GymStyle} durationInFrames={GYM_STYLE_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ hasFg: false }} />
      <Composition id="DKGStyle" component={DKGStyle} durationInFrames={DKG_STYLE_FRAMES} fps={30} width={1080} height={1920} />
      {Object.entries(REF_PRESETS).map(([id, p]) => (
        <Composition key={id} id={id} component={RefBeforeAfter} durationInFrames={refFrames(p)} fps={30} width={1080} height={1920} defaultProps={p} />
      ))}
      <Composition id="HiringReel" component={HiringReel} durationInFrames={HIRING_TOTAL_FRAMES} fps={30} width={1080} height={1920} />
      <Composition
        id="OfferReel"
        component={OfferReel}
        durationInFrames={OFFER_TOTAL_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />

      <Composition
        id="LeadPilotWhatsApp"
        component={LeadPilotReel}
        durationInFrames={LEADPILOT_TOTAL_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />

      <Composition
        id="RefTemplate"
        component={RefTemplate}
        durationInFrames={INTRO_FRAMES + content.chapters.length * BEAT_FRAMES + OUTRO_FRAMES}
        fps={30}
        width={FRAME_WIDTH}
        height={FRAME_HEIGHT}
        calculateMetadata={templateMetadata}
      />

      <Composition
        id="AutomationReel"
        component={AutomationReel}
        durationInFrames={900}
        fps={30}
        width={576}
        height={1280}
      />
    </>
  );
};
