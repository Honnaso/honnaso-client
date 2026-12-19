import Foundation
import CoreGraphics
import CoreText
import ImageIO
typealias D = CGFloat
var c:CGContext!
let night="092D2B", pine="12443D", ivory="FFF5DF", ink="212921", red="B82833", gold="FFCE65", mint="B0E5C6", white="FFFFFF", muted="536356", cream="F6E9CA"
let root=URL(fileURLWithPath:FileManager.default.currentDirectoryPath)
let size=CGRect(x:0,y:0,width:1440,height:900)
var media=size
let pdf=CGContext(root.appendingPathComponent("honnaso-PC.pdf") as CFURL,mediaBox:&media,nil)!
var cache=[String:CGImage]()
func color(_ s:String)->CGColor{
 let n=Int(s,radix:16)!
 return CGColor(red:D(n>>16)/255,green:D(n>>8&255)/255,blue:D(n&255)/255,alpha:1)
}
func box(_ x:D,_ y:D,_ w:D,_ h:D,_ fill:String,_ r:D=0){
 c.setFillColor(color(fill)); c.addPath(CGPath(roundedRect:CGRect(x:x,y:y,width:w,height:h),cornerWidth:r,cornerHeight:r,transform:nil));c.fillPath()
}
func t(_ s:String,_ x:D,_ y:D,_ z:D,_ col:String=ink,_ mid:Bool=false,_ weight:String="Bold"){
 let font=CTFontCreateWithName(("AppleSDGothicNeo-"+weight) as CFString,z,nil)
 let a=NSAttributedString(string:s,attributes:[.init(kCTFontAttributeName as String):font,.init(kCTForegroundColorAttributeName as String):color(col)])
 let l=CTLineCreateWithAttributedString(a),w=D(CTLineGetTypographicBounds(l,nil,nil,nil))
 c.saveGState();c.translateBy(x:x-(mid ? w/2:0),y:y+z*0.34);c.scaleBy(x:1,y:-1);c.textMatrix = .identity;c.textPosition = .zero; CTLineDraw(l,c);c.restoreGState()
}
func btn(_ s:String,_ x:D,_ y:D,_ w:D,_ h:D,_ fill:String=red,_ fg:String=white,_ z:D=19){
 box(x,y,w,h,fill,min(h/2,15));t(s,x+w/2,y+h/2,z,fg,true)
}
func im(_ name:String,_ x:D,_ y:D,_ w:D,_ h:D,_ r:D=0){
 if cache[name]==nil{
 let dir=name=="stage" ? "scene":name=="gift" ? "props":"cast"
 let source=CGImageSourceCreateWithURL(root.appendingPathComponent("public/honnaso/"+(name=="honnaso-logo" ? "" : dir+"/")+name+".png") as CFURL,nil)!
 cache[name]=CGImageSourceCreateImageAtIndex(source,0,nil)!}
 let image=cache[name]!, ratio=min(w/D(image.width),h/D(image.height)),ww=D(image.width)*ratio,hh=D(image.height)*ratio
 c.saveGState();c.translateBy(x:x+(w-ww)/2,y:y+h);c.scaleBy(x:1,y:-1)
 c.addPath(CGPath(roundedRect:CGRect(x:0,y:0,width:ww,height:hh),cornerWidth:r,cornerHeight:r,transform:nil));c.clip()
 c.draw(image,in:CGRect(x:0,y:0,width:ww,height:hh));c.restoreGState()
}
let cast=["penguin","cat","rabbit","bear","reindeer"], names=["펭귄 23호","고양이 7호","토끼 12호","곰 8호","순록 25호"]
func header(){
 box(0,0,1440,900,night);t("혼나소",64,52,39,gold,false,"Heavy");t("혼자인 나를 소개하소",189,55,17,ivory)
 t("CHRISTMAS    /    2026",1170,53,16,mint);t("✦",1350,52,22,gold)
 box(64,96,1312,1,"346059")
}
func stage(_ x:D,_ y:D,_ w:D,_ who:Int,_ time:String){
 let h=w*941/1672
 im("stage",x,y,w,h,22)
 im("santa",x+w*0.17,y+h*0.21,w*0.32,h*0.60)
 im(cast[who],x+w*0.515,y+h*0.29,w*0.30,h*0.52)
 let f=max(11,w*0.019)
 btn("산타 MC",x+w*0.30-2.8*f,y+h*0.827,5.6*f,1.85*f,ivory,ink,f)
 btn(names[who],x+w*0.665-3*f,y+h*0.827,6*f,1.85*f,ivory,ink,f)
 btn(time=="00:10" ? "마감 중":"●  ON AIR",x+0.032*w,y+0.035*w,5.9*f,2*f,red,white,f*0.89)
 btn(time,x+w*0.965-5*f,y+0.035*w,5*f,2*f,night,gold,f)
}
func lineup(_ x:D,_ y:D,_ w:D){
 for j in 0..<5{im(cast[j],x+D(j)*w/5,y,w/5,w/5)}
}
func home(){
 header();im("stage",64,154,818,461,26)
 im("honnaso-logo",263,174,420,216)
 lineup(129,380,685)
 t("★   01    방 코드로 함께",82,673,21,gold);t("02    목소리는 변조해서",365,673,21,gold);t("03    공감왕에게 선물을",639,673,21,gold)
 t("시작할 때 모인 최대 5명을 무작위로 호명해요. 다른 사람 차례엔 채팅과 공감으로!",82,725,21,ivory)
 box(913,154,463,631,ivory,27)
 t("CHRISTMAS  SPECIAL     ✦",955,213,17,red)
 t("오늘은 내가",955,294,54,ink,false,"Heavy");t("주인공이소!",955,357,54,ink,false,"Heavy")
 t("당당한 솔로 선배 산타가 진행하는",955,431,22);t("5인 크리스마스 토크쇼",955,465,22)
 btn("혼자 체험하기   →",953,520,383,65)
 box(953,619,383,1,"D8C8AF")
 btn("방 코드 입력",953,651,247,57,white,muted);btn("입장",1213,651,123,57,gold,ink)
 t("코드 없이도 혼자 체험할 수 있어요.",953,744,17,muted);btn("소리 켜기",1208,722,130,44,cream,ink,16)
}
func chat(_ x:D,_ y:D,_ w:D,_ who:Int){
 let h:D=601
 box(x,y,w,h,ivory,22);t("방청석",x+21,y+34,22);btn("5 / 5",x+w-81,y+17,62,32,mint,night,15)
 let texts=["이 무대 좀 탐나는데요","딸기 케이크 한 판 인정!","그날 뭐 드셨어요?","혼자면 딸기 전부 내 거","메리 크리스마스!"]
 for j in 0..<5{
 let k=[3,2,who==4 ? 0:4,who==1 ? 0:1,3][j],a=y+72+D(j)*85
 im(cast[k],x+18,a,45,45);t(names[k],x+74,a+10,15,pine);t(texts[j],x+74,a+34,17)
 }
 box(x+15,y+h-68,w-30,52,white,12);t("한마디 남기기",x+31,y+h-42,16,muted);btn("전송",x+w-85,y+h-63,65,42,pine,white,16)
}
func live(_ state:Int){
 header();let own=state==5,done=state==7
 t("✦    오늘의 주제",64,137,17,gold);t(own ? "혼자라서 눈치 안 보고 해본 일":done ? "내가 나에게 준 최고의 선물":"혼자만 알고 싶은 크리스마스 메뉴",64,182,34,ivory)
 t(own ? "내 소개   01 / 05":done ? "공감 마감   05 / 05":"소개   02 / 05",789,179,18,mint)
 stage(64,220,899,own ? 1:done ? 4:0,own ? "04:52":done ? "00:10":"01:42")
 chat(987,135,389,own ? 1:done ? 4:0);box(64,749,899,95,pine,20)
 if own{t("●   변조된 목소리로 소개 중",94,796,23,ivory);btn("발표 끝내기",742,768,193,55)}
 else if done{t("산타 MC    멋진 소개였습니다. 박수 부탁드려요!",92,797,22,ivory);btn("♥   공감 완료",748,769,186,53,mint,ink)}
 else{for (j,v) in ["👏","😂","❤️","🎄","🔥"].enumerated(){t(v,120+D(j)*65,795,32,white,true)}
 btn("♡  공감해요",450,770,161,52,gold,ink);btn("앵콜  +1분",624,770,145,52,night,white);btn("잠깐만요",786,770,148,52,ivory,red)}
 t(done ? "마지막 공감 시간이에요.":own ? "지금은 내 마이크만 열려 있어요.":"공감은 발표자마다 한 번씩!",996,786,19,gold)
 t(done ? "잠시 후 산타가 결과를 알려드려요.":own ? "원할 때 언제든 끝낼 수 있어요.":"이모지는 마음껏 보내도 돼요.",996,820,17,ivory)
}
func ticket(_ i:Int){
 header()
 let entries:[Int:[String]]=[
 1:["01   /   SECRET CARD","나만 아는 TMI 한 줄","오늘의 공감왕에게 익명으로 도착해요.","카드 봉인하기","건너뛰기"],
 2:["02   /   GREEN ROOM","고양이 7호 님, 어서 와요!","시작할 때 모인 모두를 산타가 한 번씩 무작위로 불러요.","변조 목소리 확인하기",""],
 3:["03   /   YOUR TURN","고양이 7호 씨, 나오세요!","호명 후 30초 안에 시작하지 않으면 다음 사람으로 넘어가요.","발표 시작","다시 뽑기 1회"],
 4:["04   /   AUDIENCE","이번 회차는 관객으로 함께해요","시작 후에 들어왔어요. 채팅과 리액션으로 무대를 즐겨 주세요.","무대 보기",""],
 8:["05   /   CHRISTMAS AWARD","오늘의 공감왕, 고양이 7호!","익명 카드 두 장이 도착했어요.","선물 열기",""],
 9:["06   /   FOR YOUR EYES ONLY","나만 보는 크리스마스 카드","카드 내용은 회차가 끝나면 사라져요.","다 읽었어요",""],
 10:["07   /   MERRY CHRISTMAS","오늘도 혼자서 잘 놀았소!","내일 친구에게 들려주고 싶은 장면은 무엇인가요?","처음으로",""]]
 let a=entries[i]!
 for x in [D(0),D(1200)]{
 for j in 0..<4{t("✦",x+(j%2==0 ? 115:180),210+D(j)*157,j%2==0 ? 35:19,j%2==0 ? gold:mint)}}
 box(272,146,896,665,pine,36);box(272,137,896,665,ivory,36)
 for j in 0...24{box(315+33*D(j),238,19,2,"CCB794")}
 t(a[0],720,191,18,red,true,"Heavy");t(a[1],720,305,43,ink,true,"Heavy")
 t(a[2],720,367,22,muted,true)
 if i==1{
 box(389,424,662,160,white,18);t("나는 혼자 케이크를 먹을 때…",418,462,23,muted);t("0 / 80",959,549,16,muted)
 t("실명, 연락처, 학교와 회사는 빼주세요.",720,624,18,red,true)
 }else if i==9{
 for j in 0...1{box(369,422+D(j)*110,702,89,j==0 ? cream:mint,15)}
 t("“영화 보러 가면 양옆에 팝콘을 하나씩 둬요.”",720,468,22,ink,true)
 t("“산타의 TMI! 배달 마치고 혼자 먹는 쿠키가 최고예요.”",720,578,22,ink,true)
 }else if i==2 || i==10{
 if i==2{for (j,k) in [1,0,2,3,4].enumerated(){let x=400+D(j)*128;im(cast[k],x,405,128,126);t(j==0 ? "나":names[k],x+64,558,18,pine,true)}}else{lineup(400,444,640)};t(i==2 ? "목소리를 바꿔도 알아볼 수 있어요. 녹음과 공유는 삼가 주세요.":"다음에도 마이크는 우리 거!",720,626,18,pine,true)
 }else if i==3{im("santa",422,424,160,174);btn("남은 시간   00:30",639,436,243,49,pine,ivory,20);t("혼자라서 눈치 안 보고 해본 일",778,535,28,ink,true,"Heavy");t("발표 시작을 누르기 전까지 마이크는 꺼져 있어요.",720,636,18,pine,true)}else if i==4{lineup(400,444,640)}else{im("gift",580,407,280,238)}
 if !a[4].isEmpty{btn(a[4],424,691,250,62,cream,ink,21);btn(a[3],692,691,324,62,red,white,21)}
 else{btn(a[3],520,691,400,62,red,white,21)}
}
func guide(_ ops:Bool){
 header()
 if ops{
 t("방송 진행실",64,167,40,ivory);btn("운영자 전용",1194,140,175,46,mint,ink)
 stage(64,226,820,0,"01:42");box(915,225,456,462,ivory,20)
 t("호명 대기   3명",945,265,25)
 for j in 2...4{im(cast[j],946,175+65*D(j),58,58);t(names[j],1035,204+65*D(j),21)}
 btn("다음 호명",943,514,398,56);btn("발표 마감",943,591,398,56,cream,ink)
 btn("마이크 중단",64,723,203,58);btn("채팅 숨김",280,723,198,58,ivory,ink);btn("회차 종료",1173,723,198,58,ivory,red)
 }else{
 t("당당한 솔로 5인과 산타 MC",64,169,40,ivory);t("CAST  /  COLORS",1175,164,18,mint)
 for j in 0...5{let x=64+D(j)*220;im(j==5 ? "santa":cast[j],x,245,203,230);t(j==5 ? "산타 MC":names[j],x+101,523,23,ivory,true)}
 for (j,v) in [night,pine,ivory,ink,red,gold,mint,"DBCDB2"].enumerated(){
 let x=64+D(j)*165;box(x,615,154,117,v,15)
 t(["Night","Pine","Paper","Ink","Berry","Gold","Mint","Line"][j],x+15,648,18,[0,1,3,4].contains(j) ? white:ink)
 t("#"+v,x+15,699,20,[0,1,3,4].contains(j) ? white:ink)}
 t("기본 간격 8px     /     화면 여백 64px     /     버튼 높이 46px 이상     /     한글 기본 서체 Apple SD Gothic Neo",64,803,19,mint)
 }
}
func draw(_ i:Int){
 c.saveGState();c.translateBy(x:0,y:900);c.scaleBy(x:1,y:-1);c.interpolationQuality = .high
 switch i{case 0:home();case 5...7:live(i);case 11,12:guide(i==11);default:ticket(i)}
 c.restoreGState()
}
for i in 0..<13{
 c=pdf;pdf.beginPDFPage(nil);draw(i);pdf.endPDFPage()
 c=CGContext(data:nil,width:1440,height:900,bitsPerComponent:8,bytesPerRow:0,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
 draw(i)
 let dest=CGImageDestinationCreateWithURL(root.appendingPathComponent(String(format:"screens/%02d.png",i+1)) as CFURL,"public.png" as CFString,1,nil)!
 CGImageDestinationAddImage(dest,c.makeImage()!,nil);CGImageDestinationFinalize(dest)
}
pdf.closePDF()
