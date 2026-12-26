// Written by scripts/build-works-shots.mjs. Don't edit it.
import type { StaticImageData } from "next/image";
import enmanPc from "./enman-pc.webp";
import enmanSp from "./enman-sp.webp";
import fpcPc from "./fpc-pc.webp";
import fpcSp from "./fpc-sp.webp";
import caroPc from "./caro-pc.webp";
import caroSp from "./caro-sp.webp";
import rikyuPc from "./rikyu-pc.webp";
import rikyuSp from "./rikyu-sp.webp";
import shinkaPc from "./shinka-pc.webp";
import shinkaSp from "./shinka-sp.webp";
import bstemPc from "./bstem-pc.webp";
import bstemSp from "./bstem-sp.webp";
import eicohPc from "./eicoh-pc.webp";
import eicohSp from "./eicoh-sp.webp";
import neluPc from "./nelu-pc.webp";
import neluSp from "./nelu-sp.webp";
import cantinaPc from "./cantina-pc.webp";
import cantinaSp from "./cantina-sp.webp";
import oceanplacePc from "./oceanplace-pc.webp";
import oceanplaceSp from "./oceanplace-sp.webp";
import blueyardPc from "./blueyard-pc.webp";
import blueyardSp from "./blueyard-sp.webp";
import harukaPc from "./haruka-pc.webp";
import harukaSp from "./haruka-sp.webp";
import piasPc from "./pias-pc.webp";
import piasSp from "./pias-sp.webp";
import groenPc from "./groen-pc.webp";
import groenSp from "./groen-sp.webp";
import perenoelPc from "./perenoel-pc.webp";
import perenoelSp from "./perenoel-sp.webp";
import bluepointPc from "./bluepoint-pc.webp";
import bluepointSp from "./bluepoint-sp.webp";
import wonderbaggagePc from "./wonderbaggage-pc.webp";
import wonderbaggageSp from "./wonderbaggage-sp.webp";
import kyokarouPc from "./kyokarou-pc.webp";
import kyokarouSp from "./kyokarou-sp.webp";
import kanademonoPc from "./kanademono-pc.webp";
import kanademonoSp from "./kanademono-sp.webp";
import herliptoPc from "./herlipto-pc.webp";
import herliptoSp from "./herlipto-sp.webp";
import koogePc from "./kooge-pc.webp";
import koogeSp from "./kooge-sp.webp";
import angeluxPc from "./angelux-pc.webp";
import angeluxSp from "./angelux-sp.webp";
import nakamurahotelPc from "./nakamurahotel-pc.webp";
import nakamurahotelSp from "./nakamurahotel-sp.webp";
import sorridentePc from "./sorridente-pc.webp";
import sorridenteSp from "./sorridente-sp.webp";
import infordioPc from "./infordio-pc.webp";
import infordioSp from "./infordio-sp.webp";
import shinetsuPc from "./shinetsu-pc.webp";
import shinetsuSp from "./shinetsu-sp.webp";
import eponPc from "./epon-pc.webp";
import eponSp from "./epon-sp.webp";
import lenzPc from "./lenz-pc.webp";
import lenzSp from "./lenz-sp.webp";
import nabeshimaPc from "./nabeshima-pc.webp";
import nabeshimaSp from "./nabeshima-sp.webp";
import tsutsumiPc from "./tsutsumi-pc.webp";
import tsutsumiSp from "./tsutsumi-sp.webp";
import kumonPc from "./kumon-pc.webp";
import kumonSp from "./kumon-sp.webp";
import yasutakesobaPc from "./yasutakesoba-pc.webp";
import yasutakesobaSp from "./yasutakesoba-sp.webp";
import fukuoPc from "./fukuo-pc.webp";
import fukuoSp from "./fukuo-sp.webp";
import umegaemochiPc from "./umegaemochi-pc.webp";
import umegaemochiSp from "./umegaemochi-sp.webp";
import glowmitaPc from "./glowmita-pc.webp";
import glowmitaSp from "./glowmita-sp.webp";
import moheimPc from "./moheim-pc.webp";
import moheimSp from "./moheim-sp.webp";
import nakamurachoriPc from "./nakamurachori-pc.webp";
import nakamurachoriSp from "./nakamurachori-sp.webp";
import cosmicPc from "./cosmic-pc.webp";
import cosmicSp from "./cosmic-sp.webp";
import datagridPc from "./datagrid-pc.webp";
import datagridSp from "./datagrid-sp.webp";
import mamiyaPc from "./mamiya-pc.webp";
import mamiyaSp from "./mamiya-sp.webp";
import tadamiPc from "./tadami-pc.webp";
import tadamiSp from "./tadami-sp.webp";
import shogakukanPc from "./shogakukan-pc.webp";
import shogakukanSp from "./shogakukan-sp.webp";
import haruniPc from "./haruni-pc.webp";
import haruniSp from "./haruni-sp.webp";
import rerisePc from "./rerise-pc.webp";
import reriseSp from "./rerise-sp.webp";
import tsmPc from "./tsm-pc.webp";
import tsmSp from "./tsm-sp.webp";
import botanistPc from "./botanist-pc.webp";
import botanistSp from "./botanist-sp.webp";
import shiroitoPc from "./shiroito-pc.webp";
import shiroitoSp from "./shiroito-sp.webp";
import finetuningPc from "./finetuning-pc.webp";
import fujiiryokiPc from "./fujiiryoki-pc.webp";
import fujiiryokiSp from "./fujiiryoki-sp.webp";
import seijoPc from "./seijo-pc.webp";
import seijoSp from "./seijo-sp.webp";
import calorePc from "./calore-pc.webp";
import caloreSp from "./calore-sp.webp";
import gosgymPc from "./gosgym-pc.webp";
import gosgymSp from "./gosgym-sp.webp";
import jewelrainPc from "./jewelrain-pc.webp";
import jewelrainSp from "./jewelrain-sp.webp";
import lamuteePc from "./lamutee-pc.webp";
import lamuteeSp from "./lamutee-sp.webp";
import reestatePc from "./reestate-pc.webp";
import reestateSp from "./reestate-sp.webp";
import hailey5Pc from "./hailey5-pc.webp";
import hailey5Sp from "./hailey5-sp.webp";
import bsearchPc from "./bsearch-pc.webp";
import bsearchSp from "./bsearch-sp.webp";
import system8Pc from "./system8-pc.webp";
import system8Sp from "./system8-sp.webp";
import fellowsPc from "./fellows-pc.webp";
import fellowsSp from "./fellows-sp.webp";
import maruibridalPc from "./maruibridal-pc.webp";
import maruibridalSp from "./maruibridal-sp.webp";
import tutuPc from "./tutu-pc.webp";
import tutuSp from "./tutu-sp.webp";
import alchemyPc from "./alchemy-pc.webp";
import alchemySp from "./alchemy-sp.webp";
import fukuibankPc from "./fukuibank-pc.webp";
import fukuibankSp from "./fukuibank-sp.webp";
import chuginPc from "./chugin-pc.webp";
import chuginSp from "./chugin-sp.webp";
import npbPc from "./npb-pc.webp";
import npbSp from "./npb-sp.webp";
import tarushiruPc from "./tarushiru-pc.webp";
import tarushiruSp from "./tarushiru-sp.webp";
import hiproPc from "./hipro-pc.webp";
import hiproSp from "./hipro-sp.webp";
import hikakubizPc from "./hikakubiz-pc.webp";
import hikakubizSp from "./hikakubiz-sp.webp";
import oharaPc from "./ohara-pc.webp";
import oharaSp from "./ohara-sp.webp";
import caplicoPc from "./caplico-pc.webp";
import caplicoSp from "./caplico-sp.webp";
import espriquePc from "./esprique-pc.webp";
import espriqueSp from "./esprique-sp.webp";
import nailquickPc from "./nailquick-pc.webp";
import nailquickSp from "./nailquick-sp.webp";
import koikeyaPc from "./koikeya-pc.webp";
import koikeyaSp from "./koikeya-sp.webp";
import clearproPc from "./clearpro-pc.webp";
import clearproSp from "./clearpro-sp.webp";
import eveunbluePc from "./eveunblue-pc.webp";
import eveunblueSp from "./eveunblue-sp.webp";
import ryodentalPc from "./ryodental-pc.webp";
import ryodentalSp from "./ryodental-sp.webp";
import misaclinicPc from "./misaclinic-pc.webp";
import misaclinicSp from "./misaclinic-sp.webp";
import shimashikaPc from "./shimashika-pc.webp";
import shimashikaSp from "./shimashika-sp.webp";
import hiraishiPc from "./hiraishi-pc.webp";
import hiraishiSp from "./hiraishi-sp.webp";
import shinkokyuPc from "./shinkokyu-pc.webp";
import shinkokyuSp from "./shinkokyu-sp.webp";
import squidmaniaPc from "./squidmania-pc.webp";
import squidmaniaSp from "./squidmania-sp.webp";
import eizoPc from "./eizo-pc.webp";
import eizoSp from "./eizo-sp.webp";
import diskgaragePc from "./diskgarage-pc.webp";
import diskgarageSp from "./diskgarage-sp.webp";
import fujiwaraPc from "./fujiwara-pc.webp";
import fujiwaraSp from "./fujiwara-sp.webp";
import workwithartPc from "./workwithart-pc.webp";
import workwithartSp from "./workwithart-sp.webp";
import shinpakuPc from "./shinpaku-pc.webp";
import shinpakuSp from "./shinpaku-sp.webp";
import skymillPc from "./skymill-pc.webp";
import skymillSp from "./skymill-sp.webp";
import narikomaPc from "./narikoma-pc.webp";
import narikomaSp from "./narikoma-sp.webp";
import ryukyuindigoPc from "./ryukyuindigo-pc.webp";
import ryukyuindigoSp from "./ryukyuindigo-sp.webp";
import buncomoPc from "./buncomo-pc.webp";
import buncomoSp from "./buncomo-sp.webp";
import flyingfishPc from "./flyingfish-pc.webp";
import flyingfishSp from "./flyingfish-sp.webp";
import hattoriPc from "./hattori-pc.webp";
import hattoriSp from "./hattori-sp.webp";
import hokkaidoaeroPc from "./hokkaidoaero-pc.webp";
import hokkaidoaeroSp from "./hokkaidoaero-sp.webp";
import connectPc from "./connect-pc.webp";
import connectSp from "./connect-sp.webp";
import arinomamaPc from "./arinomama-pc.webp";
import arinomamaSp from "./arinomama-sp.webp";
import shichikenPc from "./shichiken-pc.webp";
import shichikenSp from "./shichiken-sp.webp";
import vectivPc from "./vectiv-pc.webp";
import vectivSp from "./vectiv-sp.webp";
import unionartPc from "./unionart-pc.webp";
import unionartSp from "./unionart-sp.webp";
import fukuokakenbiPc from "./fukuokakenbi-pc.webp";
import fukuokakenbiSp from "./fukuokakenbi-sp.webp";
import mytrexPc from "./mytrex-pc.webp";
import mytrexSp from "./mytrex-sp.webp";
import roversiPc from "./roversi-pc.webp";
import roversiSp from "./roversi-sp.webp";
import norikuraPc from "./norikura-pc.webp";
import yellowstarsPc from "./yellowstars-pc.webp";
import yellowstarsSp from "./yellowstars-sp.webp";
import atleticoPc from "./atletico-pc.webp";
import atleticoSp from "./atletico-sp.webp";
import returntonaturePc from "./returntonature-pc.webp";
import returntonatureSp from "./returntonature-sp.webp";
import shioyaPc from "./shioya-pc.webp";
import shioyaSp from "./shioya-sp.webp";
import hoshigaokaPc from "./hoshigaoka-pc.webp";
import hoshigaokaSp from "./hoshigaoka-sp.webp";
import nishiwakiPc from "./nishiwaki-pc.webp";
import nishiwakiSp from "./nishiwaki-sp.webp";
import fuyuugaiPc from "./fuyuugai-pc.webp";
import fuyuugaiSp from "./fuyuugai-sp.webp";
import kindaiPc from "./kindai-pc.webp";
import kindaiSp from "./kindai-sp.webp";
import touPc from "./tou-pc.webp";
import touSp from "./tou-sp.webp";
import infinityvectorPc from "./infinityvector-pc.webp";
import infinityvectorSp from "./infinityvector-sp.webp";
import commePc from "./comme-pc.webp";
import commeSp from "./comme-sp.webp";
import tamadicPc from "./tamadic-pc.webp";
import tamadicSp from "./tamadic-sp.webp";
import zequePc from "./zeque-pc.webp";
import zequeSp from "./zeque-sp.webp";
import medipalPc from "./medipal-pc.webp";
import medipalSp from "./medipal-sp.webp";
import roadninjaPc from "./roadninja-pc.webp";
import roadninjaSp from "./roadninja-sp.webp";
import quuuPc from "./quuu-pc.webp";
import quuuSp from "./quuu-sp.webp";
import fastreadPc from "./fastread-pc.webp";
import fastreadSp from "./fastread-sp.webp";
import labnotePc from "./labnote-pc.webp";
import labnoteSp from "./labnote-sp.webp";
import luckycoinPc from "./luckycoin-pc.webp";
import luckycoinSp from "./luckycoin-sp.webp";

export const shots: Partial<Record<string, { desktop: StaticImageData; phone?: StaticImageData }>> = {
  enman: { desktop: enmanPc, phone: enmanSp },
  fpc: { desktop: fpcPc, phone: fpcSp },
  caro: { desktop: caroPc, phone: caroSp },
  rikyu: { desktop: rikyuPc, phone: rikyuSp },
  shinka: { desktop: shinkaPc, phone: shinkaSp },
  bstem: { desktop: bstemPc, phone: bstemSp },
  eicoh: { desktop: eicohPc, phone: eicohSp },
  nelu: { desktop: neluPc, phone: neluSp },
  cantina: { desktop: cantinaPc, phone: cantinaSp },
  oceanplace: { desktop: oceanplacePc, phone: oceanplaceSp },
  blueyard: { desktop: blueyardPc, phone: blueyardSp },
  haruka: { desktop: harukaPc, phone: harukaSp },
  pias: { desktop: piasPc, phone: piasSp },
  groen: { desktop: groenPc, phone: groenSp },
  perenoel: { desktop: perenoelPc, phone: perenoelSp },
  bluepoint: { desktop: bluepointPc, phone: bluepointSp },
  wonderbaggage: { desktop: wonderbaggagePc, phone: wonderbaggageSp },
  kyokarou: { desktop: kyokarouPc, phone: kyokarouSp },
  kanademono: { desktop: kanademonoPc, phone: kanademonoSp },
  herlipto: { desktop: herliptoPc, phone: herliptoSp },
  kooge: { desktop: koogePc, phone: koogeSp },
  angelux: { desktop: angeluxPc, phone: angeluxSp },
  nakamurahotel: { desktop: nakamurahotelPc, phone: nakamurahotelSp },
  sorridente: { desktop: sorridentePc, phone: sorridenteSp },
  infordio: { desktop: infordioPc, phone: infordioSp },
  shinetsu: { desktop: shinetsuPc, phone: shinetsuSp },
  epon: { desktop: eponPc, phone: eponSp },
  lenz: { desktop: lenzPc, phone: lenzSp },
  nabeshima: { desktop: nabeshimaPc, phone: nabeshimaSp },
  tsutsumi: { desktop: tsutsumiPc, phone: tsutsumiSp },
  kumon: { desktop: kumonPc, phone: kumonSp },
  yasutakesoba: { desktop: yasutakesobaPc, phone: yasutakesobaSp },
  fukuo: { desktop: fukuoPc, phone: fukuoSp },
  umegaemochi: { desktop: umegaemochiPc, phone: umegaemochiSp },
  glowmita: { desktop: glowmitaPc, phone: glowmitaSp },
  moheim: { desktop: moheimPc, phone: moheimSp },
  nakamurachori: { desktop: nakamurachoriPc, phone: nakamurachoriSp },
  cosmic: { desktop: cosmicPc, phone: cosmicSp },
  datagrid: { desktop: datagridPc, phone: datagridSp },
  mamiya: { desktop: mamiyaPc, phone: mamiyaSp },
  tadami: { desktop: tadamiPc, phone: tadamiSp },
  shogakukan: { desktop: shogakukanPc, phone: shogakukanSp },
  haruni: { desktop: haruniPc, phone: haruniSp },
  rerise: { desktop: rerisePc, phone: reriseSp },
  tsm: { desktop: tsmPc, phone: tsmSp },
  botanist: { desktop: botanistPc, phone: botanistSp },
  shiroito: { desktop: shiroitoPc, phone: shiroitoSp },
  finetuning: { desktop: finetuningPc },
  fujiiryoki: { desktop: fujiiryokiPc, phone: fujiiryokiSp },
  seijo: { desktop: seijoPc, phone: seijoSp },
  calore: { desktop: calorePc, phone: caloreSp },
  gosgym: { desktop: gosgymPc, phone: gosgymSp },
  jewelrain: { desktop: jewelrainPc, phone: jewelrainSp },
  lamutee: { desktop: lamuteePc, phone: lamuteeSp },
  reestate: { desktop: reestatePc, phone: reestateSp },
  hailey5: { desktop: hailey5Pc, phone: hailey5Sp },
  bsearch: { desktop: bsearchPc, phone: bsearchSp },
  system8: { desktop: system8Pc, phone: system8Sp },
  fellows: { desktop: fellowsPc, phone: fellowsSp },
  maruibridal: { desktop: maruibridalPc, phone: maruibridalSp },
  tutu: { desktop: tutuPc, phone: tutuSp },
  alchemy: { desktop: alchemyPc, phone: alchemySp },
  fukuibank: { desktop: fukuibankPc, phone: fukuibankSp },
  chugin: { desktop: chuginPc, phone: chuginSp },
  npb: { desktop: npbPc, phone: npbSp },
  tarushiru: { desktop: tarushiruPc, phone: tarushiruSp },
  hipro: { desktop: hiproPc, phone: hiproSp },
  hikakubiz: { desktop: hikakubizPc, phone: hikakubizSp },
  ohara: { desktop: oharaPc, phone: oharaSp },
  caplico: { desktop: caplicoPc, phone: caplicoSp },
  esprique: { desktop: espriquePc, phone: espriqueSp },
  nailquick: { desktop: nailquickPc, phone: nailquickSp },
  koikeya: { desktop: koikeyaPc, phone: koikeyaSp },
  clearpro: { desktop: clearproPc, phone: clearproSp },
  eveunblue: { desktop: eveunbluePc, phone: eveunblueSp },
  ryodental: { desktop: ryodentalPc, phone: ryodentalSp },
  misaclinic: { desktop: misaclinicPc, phone: misaclinicSp },
  shimashika: { desktop: shimashikaPc, phone: shimashikaSp },
  hiraishi: { desktop: hiraishiPc, phone: hiraishiSp },
  shinkokyu: { desktop: shinkokyuPc, phone: shinkokyuSp },
  squidmania: { desktop: squidmaniaPc, phone: squidmaniaSp },
  eizo: { desktop: eizoPc, phone: eizoSp },
  diskgarage: { desktop: diskgaragePc, phone: diskgarageSp },
  fujiwara: { desktop: fujiwaraPc, phone: fujiwaraSp },
  workwithart: { desktop: workwithartPc, phone: workwithartSp },
  shinpaku: { desktop: shinpakuPc, phone: shinpakuSp },
  skymill: { desktop: skymillPc, phone: skymillSp },
  narikoma: { desktop: narikomaPc, phone: narikomaSp },
  ryukyuindigo: { desktop: ryukyuindigoPc, phone: ryukyuindigoSp },
  buncomo: { desktop: buncomoPc, phone: buncomoSp },
  flyingfish: { desktop: flyingfishPc, phone: flyingfishSp },
  hattori: { desktop: hattoriPc, phone: hattoriSp },
  hokkaidoaero: { desktop: hokkaidoaeroPc, phone: hokkaidoaeroSp },
  connect: { desktop: connectPc, phone: connectSp },
  arinomama: { desktop: arinomamaPc, phone: arinomamaSp },
  shichiken: { desktop: shichikenPc, phone: shichikenSp },
  vectiv: { desktop: vectivPc, phone: vectivSp },
  unionart: { desktop: unionartPc, phone: unionartSp },
  fukuokakenbi: { desktop: fukuokakenbiPc, phone: fukuokakenbiSp },
  mytrex: { desktop: mytrexPc, phone: mytrexSp },
  roversi: { desktop: roversiPc, phone: roversiSp },
  norikura: { desktop: norikuraPc },
  yellowstars: { desktop: yellowstarsPc, phone: yellowstarsSp },
  atletico: { desktop: atleticoPc, phone: atleticoSp },
  returntonature: { desktop: returntonaturePc, phone: returntonatureSp },
  shioya: { desktop: shioyaPc, phone: shioyaSp },
  hoshigaoka: { desktop: hoshigaokaPc, phone: hoshigaokaSp },
  nishiwaki: { desktop: nishiwakiPc, phone: nishiwakiSp },
  fuyuugai: { desktop: fuyuugaiPc, phone: fuyuugaiSp },
  kindai: { desktop: kindaiPc, phone: kindaiSp },
  tou: { desktop: touPc, phone: touSp },
  infinityvector: { desktop: infinityvectorPc, phone: infinityvectorSp },
  comme: { desktop: commePc, phone: commeSp },
  tamadic: { desktop: tamadicPc, phone: tamadicSp },
  zeque: { desktop: zequePc, phone: zequeSp },
  medipal: { desktop: medipalPc, phone: medipalSp },
  roadninja: { desktop: roadninjaPc, phone: roadninjaSp },
  quuu: { desktop: quuuPc, phone: quuuSp },
  fastread: { desktop: fastreadPc, phone: fastreadSp },
  labnote: { desktop: labnotePc, phone: labnoteSp },
  luckycoin: { desktop: luckycoinPc, phone: luckycoinSp },
};
