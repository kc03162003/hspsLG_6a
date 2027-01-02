export type FigureReviewStatus='visual-approved-name-or-game-confirmation-needed';
export type CityFigureDefinition={figureId:string;name:string;description:string;imageUrl:string;defaultRarity:'common'|'rare'|'epic'|'legendary';reviewStatus:FigureReviewStatus};

const image=(number:number)=>`https://kc03162003.github.io/hspsLG_6a/figures/city-resident-${String(number).padStart(2,'0')}.png`;
const resident=(number:number,name:string,description:string):CityFigureDefinition=>({figureId:`city-resident-${String(number).padStart(2,'0')}`,name,description,imageUrl:image(number),defaultRarity:'common',reviewStatus:'visual-approved-name-or-game-confirmation-needed'});

export const CITY_FIGURE_MANIFEST:readonly CityFigureDefinition[]=[
  resident(1,'星光讀本員','帶著小鳥與故事書，陪居民從一頁文字找到新的線索。'),
  resident(2,'花園照護婆婆','熟悉花草與四季變化，總能把照顧與觀察變成溫柔的學習提醒。'),
  resident(3,'齒輪修繕師','喜歡拆解機關、找出規律，再把每一個零件重新組成可靠答案。'),
  resident(4,'月光甜點師','用甜點記住步驟與順序，總是把複雜任務整理得香甜又清楚。'),
  resident(5,'點子推車老闆','推著裝滿點子的木車，擅長把零散想法變成可以完成的小任務。'),
  resident(6,'城市信差','穿梭街區傳遞消息，做事俐落，也提醒大家確認方向與目的地。'),
  resident(7,'線索小偵探','帶著放大鏡追查細節，會從文字與圖像中找出最關鍵的證據。'),
  resident(8,'心情研究員','觀察自己的想法與感受，學會用清楚的語句說出真正想表達的事。'),
  resident(9,'葉脈觀察員','喜歡記錄自然細節，能從微小變化裡發現值得探索的問題。'),
  resident(10,'星聲主持人','用聲音連結大家，擅長把重點說得明白，也讓每個人的想法被聽見。'),
  resident(11,'問號領航員','遇到問題先不急著猜，會帶大家一步一步確認線索與下一個方向。'),
  resident(12,'旅途採訪員','拿著麥克風與筆記本，把沿途發現整理成有順序的故事。'),
  resident(13,'地圖解謎員','閱讀地圖、比較位置，從路線與符號中找到通往答案的道路。'),
  resident(14,'圖表分析師','用圖表整理資料，幫大家看見數字背後的關係與變化。'),
  resident(15,'針線設計師','把觀察到的形狀、色彩與順序變成一件有規劃的作品。'),
  resident(16,'橘香麵包師','用耐心和步驟揉出香氣，也提醒大家完成任務需要穩定的節奏。'),
  resident(17,'綠葉觀察員','與小瓢蟲一起記錄植物，總能把自然現象變成好玩的探索題。'),
  resident(18,'時光量測師','帶著量測工具與沙漏，專注比較時間、距離與變化的關係。'),
  resident(19,'雲圖領航員','和小鳥一起讀圖辨位，善於把遠方的路線說成清楚的行動計畫。'),
  resident(20,'燈塔守護者','提著光穿過夜色，提醒大家在迷惘時回到證據與清楚的步驟。'),
] as const;

const byId=new Map(CITY_FIGURE_MANIFEST.map(figure=>[figure.figureId,figure]));
export const getCityFigureDefinition=(figureId:string)=>byId.get(figureId)||null;
