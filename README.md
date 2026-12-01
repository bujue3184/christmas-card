# christmas-card

一张可以抽出礼品小卡的圣诞立体贺卡。点击车站前的小火车，车厢驶过的地方会依次挂上彩带和灯饰。点亮着金边的小卡，把它从卡袋里取出来，拖动翻看，再点空白处收回。

![打开立体贺卡，启动小车，抽出小卡并翻面](docs/christmas-card.gif)

## 打开贺卡

下载仓库里的 [index.html](index.html)，用支持 WebGL 的浏览器打开。Three.js、插画和礼袋纹理都已内嵌，离线可用。也可以将这个 HTML 文件放在静态网站上分享。

点右上角「编辑贺卡」可以分别修改内外两张卡的主题和祝福。浏览器会把修改保存在当前设备。要让收件人也能看到你的文字，请按下节修改文件后再发送。

## 给 Agent 的文字修改方法

在 index.html 文件开头找到 id 为 card-defaults 的 JSON 配置，编辑下表中对应的字符串。保存文件即生效，无需构建。

| 字段 | 显示位置 | 默认文字 | 建议长度 |
| --- | --- | --- | --- |
| outer | 页面标题栏、外卡封面、车站招牌和内页 | bujue.chat | 28 字以内 |
| greet | 外卡封面及内页祝福 | Merry Christmas | 56 字以内 |
| inner | 礼品小卡正反面的主题和袋中信签 | bujue.chat | 28 字以内 |
| wish | 礼品小卡正反面的祝福 | Merry Christmas | 56 字以内 |

可直接交给 Agent 的例子：

> 请按照用户的文案修改需求,编辑 index.html 开头的 card-defaults，const defaults={outer:'bujue.chat',inner:'bujue.chat',greet:'Merry Christmas',wish:'Merry Christmas'}。保留单文件离线运行方式，用全新的浏览器会话验证外卡和抽出的小卡正反面。

已有的本地编辑优先于文件默认值。验证新版默认文字时，可以用新的浏览器配置文件，或在该页面的开发者控制台执行下面两行，清除这张卡的本地文字并刷新。

~~~js
localStorage.removeItem('bujue-pocket-v1')
location.reload()
~~~

## 公网部署

skills文件夹下是GitHub和cloudflare的公网部署技能包，若用户有部署需求可下载参考。

## 署名与许可

项目采用 [MIT 许可证](LICENSE)，内嵌 Three.js 保留其[原始 MIT 许可](licenses/three-MIT.txt)。
