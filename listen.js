// Exit Music: one example sentence per vocab word, for the listen-through audio track.
// One line per word:  key | Japanese sentence | English | verb form | how to say the word (optional)
// key = the word's reading (or spelling) with spaces removed, as in app.js norm(w.r || w.jp).
// Verb form codes: s = verb stem (ます-stem + たい/ながら/に行く/すぎる/ましょう...),
//   t = て form, n = ない form, d = short (plain) form. Blank = no verb form to point out.
// Sentences only use class vocab and grammar from Japanese 1-3 where possible.
window.KIDA_LISTEN = `
どっち、どちら|いぬとねこ、どっちが好き？|Dogs or cats, which do you like?||どっち、どちら
〜のほうが|日本語の方が、英語よりむずかしいと思う。|I think Japanese is harder than English.|d|のほうが
どっちも、りょうほうとも|わしょくとようしょく、どっちも好きです。|I like both Japanese and Western food.||どっちも、りょうほうとも
もっと、ずっと|しんかんせんは、バスより ずっと はやいです。|The bullet train is much faster than the bus.||もっと、ずっと
〜より|東京は、京都より 人が多いと思います。|I think Tokyo has more people than Kyoto.|d|より
〜ほど|ぼくは、あにほど せが たかくない。|I'm not as tall as my older brother.|n|ほど
おなじぐらい|ぼくと おとうとは、同じぐらい せが たかいです。|My little brother and I are about the same height.|
ちがいます・ちがう|日本の がっこうと アメリカの がっこうは、いろいろ ちがう。|Japanese and American schools are different in lots of ways.|d|ちがいます、ちがう
きょうと|しゅうがくりょこうで、京都に 行ってみたいです。|I want to try going to Kyoto on the school trip.|t
とかい|とかいは べんりですが、人が 多すぎます。|The city is convenient, but there are too many people.|s
しんねん|新年に、あたらしい ことを はじめたいです。|At the new year, I want to start something new.|s
しんぶん|ちちは、毎あさ 新聞を 読んでいます。|My dad reads the newspaper every morning.|t
わしょく|わしょくは、体にいいと思います。|I think Japanese food is good for the body.|d
ようしょく|きょうの ばんごはんは、ようしょくに しましょう。|Let's have Western-style food for dinner today.|s
〜ができます|ぼくは、からてが できます。|I can do karate.||ができます
〜も(amount+も)|きのう、十じかんも ねました。|I slept a whole ten hours yesterday.||も
〜しか(amount+しか)|おかねが、百円しか ない。|I only have 100 yen.|n|しか
やきゅう|日本では、やきゅうが とても にんきが あります。|Baseball is really popular in Japan.|
アメフト|アメフトを 見ながら、おやつを 食べました。|I ate snacks while watching American football.|s
かんこう|京都で、かんこう したいです。|I want to go sightseeing in Kyoto.|s
おせんべい|おせんべいは ちょっと かたいけど、おいしい。|Rice crackers are a little hard, but tasty.|
おやつ|三じに、おやつを 食べましょう。|Let's have a snack at three.|s
どうじに|二人が 同時に、「おはよう」と 言いました。|The two of them said "good morning" at the same time.|t
だいじ|よく ねるのは、とても 大事です。|Getting good sleep is really important.|d
したことあります|しんかんせんに、のった事 あります。|I've ridden the bullet train before.|d|したことあります
がいこく|いつか、外国に すんでみたいです。|Someday I want to try living in a foreign country.|t
こくない|こくないの ひこうきは、やすいです。|Domestic flights are cheap.|
〜のなかで|くだものの中で、何が 一番 好きですか。|Out of all fruits, which do you like best?||のなかで
せかい|いつか、せかいを りょこう したいです。|Someday I want to travel the world.|s
にほんいち|ふじさんは、日本一 たかい 山です。|Mt. Fuji is the tallest mountain in Japan.|
たべやすい|このパンは やわらかくて、食べやすいです。|This bread is soft and easy to eat.|s
はなしやすい|田中さんは やさしくて、話しやすいです。|Tanaka-san is kind and easy to talk to.|s
きょく、うた|このきょくを 聞くと、元気に なります。|When I listen to this song, I feel energized.|d|きょく、うた
〜ばんめに|日本で 二番目に 大きい まちは、どこですか。|What's the second biggest city in Japan?||ばんめに
でんわばんごう|電話番ごうを、おしえてください。|Please tell me your phone number.|t
いちばん|かもくの中で、すうがくが 一番 好きです。|Of all my subjects, I like math the most.|
かいがいりょこう|夏休みに、かいがいりょこうに 行きたいです。|I want to travel abroad during summer vacation.|s
こくないりょこう|ことしは、こくないりょこうに しました。|This year we went with a trip inside the country.|
のみもの|つめたい飲み物を飲みたいです。|I want to drink a cold drink.|s
かいもの|かぞくと買いものに行って、レストランで食べました。|I went shopping with my family and ate at a restaurant.|t
いしゃ|ねつがあるので、医者に行かなければいけません。|I have a fever, so I have to go to the doctor.|n
〜すぎます|ケーキを食べすぎました。|I ate too much cake.|s|すぎます
〜にききます|わからないことは、先生に聞いてください。|Please ask the teacher about things you don't understand.|t|にききます
しんりんよく|しんりんよくは、体にいいと思います。|I think forest bathing is good for the body.|d
きもち（が）いい|外を歩くのは、気もちがいいです。|Walking outside feels good.|d|きもちがいい
きもちわるい|食べすぎて、気もちわるいです。|I ate too much, so I feel sick.|s
におい|おかあさんがカレーを作っています。いいにおいです。|Mom is making curry. It smells good.|t
からだにいい|毎日やさいを食べるのは、体にいいです。|Eating vegetables every day is good for the body.|d
どうぶつ|週末、動物を見に行きましょう。|Let's go see animals this weekend.|s
うんどう|毎日うんどうしなければいけません。|You have to exercise every day.|n
わかもの|わか者は、よくどうがを見ています。|Young people are often watching videos.|t
はやねはやおき|早寝早起きは、けんこうにいいと思う。|I think early to bed, early to rise is good for your health.|d
つくります|ばんごはんに、カレーを作りましょう。|Let's make curry for dinner.|s
〜といいます|先生は「しずかにしてください」と言いました。|The teacher said, "Please be quiet."|t|といいます
〜とききます|あしたは雨だと聞きました。|I heard that it will rain tomorrow.|d|とききます
はいしゃ|はが痛いので、はいしゃに行かなければいけません。|My tooth hurts, so I have to go to the dentist.|n
うんどう（します）|音楽を聞きながら、うんどうします。|I exercise while listening to music.|s|うんどうします
ワクチン|ワクチンは少し痛いですが、体にいいです。|The vaccine hurts a little, but it's good for your body.|
つくりかた|ケーキの作り方を、おしえてください。|Please teach me how to make cake.|t
つかいます|このパソコンを使ってもいいですか。|May I use this computer?|t
つかいかた|パソコンの使い方がわからないので、あにに聞きます。|I don't know how to use the computer, so I'll ask my older brother.|n
はやおき（します）|あしたは早起きして、しんりんよくに行きます。|Tomorrow I'll get up early and go forest bathing.|t|はやおきします
ひるね|ねむいので、ひるねがしたいです。|I'm sleepy, so I want to take a nap.|s
ねぼう（します）|ねぼうしないで、早く起きてください。|Don't oversleep. Please get up early.|n|ねぼうします
すこし|少しまってください。|Please wait a little.|t
おおい|日本は、お祭りが多いと思います。|I think Japan has a lot of festivals.|d
すくない|ばんごはんのやさいが少ないです。もっと食べたいです。|There aren't many vegetables at dinner. I want to eat more.|s
だいじょうぶ|しんぱいしないで。大じょうぶです。|Don't worry. It's OK.|n
〜なくてもいい|あしたは、がっこうに行かなくてもいいです。|You don't have to go to school tomorrow.|n|なくてもいい
〜なる、なります|しょうらい、医者になりたいです。|In the future, I want to become a doctor.|s|なる、なります
かぜ（ひきます）|かぜをひいているので、うちでねています。|I have a cold, so I'm sleeping at home.|t|かぜをひきます
ねつ（あります）|ねつがあるので、がっこうを休みます。|I have a fever, so I'll stay home from school.|d|ねつがあります
かゆい|めがかゆいので、くすりがほしいです。|My eyes are itchy, so I want some medicine.|
みがきます|ねる前に、はをみがいてください。|Please brush your teeth before bed.|t
しょうらい|しょうらい何になるか、まだわからない。|I don't know yet what I'll be in the future.|n
おだいじに|かぜをひいたの？おだいじに。|You caught a cold? Take care.|d
たぶん|あしたは、たぶん雨がふると思う。|I think it will probably rain tomorrow.|d
ねるまえ|ねる前に、はをみがきましょう。|Let's brush our teeth before sleeping.|s
ねたあと|ねた後で、気もちがよくなりました。|After sleeping, I felt better.|d
あとで|あとで、メールしてください。|Please text me later.|t
あらいます|ごはんの前に、手をあらってください。|Please wash your hands before eating.|t
のむ|みずをたくさんのむ方がいいよ。|It's better to drink lots of water.|d
びょうき|びょうきのときは、うちでねた方がいいです。|When you're sick, it's better to sleep at home.|d
いたい|あたまが痛いので、うちにかえりたいです。|My head hurts, so I want to go home.|s
くすり（のみます）|ごはんを食べた後で、くすりを飲んでください。|Please take the medicine after eating.|t|くすりをのみます
〜たほうがいい|かぜのときは、早くねた方がいいですよ。|When you have a cold, you'd better go to bed early.|d|たほうがいい
〜ないほうがいい|ねる前に、テレビを見ない方がいいです。|It's better not to watch TV before bed.|n|ないほうがいい
〜ので|雨がふっているので、うちにいます。|It's raining, so I'm staying home.|t|ので
〜なければ|毎日、くすりを飲まなければいけません。|I have to take medicine every day.|n|なければ
のど|のどが痛いので、あたたかいおちゃを飲みたいです。|My throat hurts, so I want to drink warm tea.|s
つかれます|たくさん歩いて、つかれました。|I walked a lot and got tired.|t
ストレス|ストレスがあるときは、音楽を聞くといいです。|When you're stressed, it's good to listen to music.|d
びょういん|ねつが高いので、病院に行かなければいけません。|My fever is high, so I have to go to the hospital.|n
うつびょう|うつ病は、こころのびょうきです。|Depression is an illness of the heart and mind.|
りょうほう|にくとさかな、りょう方食べたいです。|I want to eat both meat and fish.|s
だいがくいん|あには、大学院でかがくをべんきょうしています。|My older brother is studying science in graduate school.|t
かぞく|家族と話すのが好きです。|I like talking with my family.|d
まいにち|毎日、はをみがかなければいけません。|You have to brush your teeth every day.|n
こんしゅう|今週は、毎日べんきょうしています。|This week I'm studying every day.|t
しゅうまつ|週末に、ともだちとえいがを見に行きたいです。|This weekend I want to go see a movie with friends.|s
けんこう|けんこうのために、早寝早起きをしています。|For my health, I go to bed early and get up early.|t
まえに|食べるまえに、手をあらいます。|Before eating, I wash my hands.|d
かわかす(かわかします）|おふろの後で、かみをかわかしてください。|Please dry your hair after your bath.|t|かわかす
あびる|あついので、シャワーをあびたいです。|It's hot, so I want to take a shower.|s
せんしゅう|先週、かぜをひいて、がっこうを休みました。|Last week I caught a cold and missed school.|t
まいつき|毎月、おじいさんに会いに行きます。|Every month I go to see my grandfather.|s
どのぐらい|えきまで、どのぐらいかかりますか。|How long does it take to get to the station?|
かかります|がっこうまで、バスで三十分かかります。|It takes thirty minutes to get to school by bus.|
いっしゅうかん|一しゅう間、日本をりょこうしたいです。|I want to travel around Japan for one week.|s
ひこうき|ひこうきにのって、日本へ行きました。|I took a plane and went to Japan.|t
ふね|ふねにのらないで、ひこうきで行きます。|I won't take a boat. I'll go by plane.|n
〜とおもう|日本語は、たのしいと思う。|I think Japanese is fun.|d|とおもう
ちかい|うちは駅にちかいので、べんりです。|My house is close to the station, so it's convenient.|
とおい|がっこうはとおいので、じてん車で行きます。|School is far, so I go by bike.|
あんぜん|日本は、あんぜんな国だと思います。|I think Japan is a safe country.|d
あぶない|あぶないので、ここであそばないでください。|It's dangerous, so please don't play here.|n
べんり|コンビニはべんりなので、よく行きます。|Convenience stores are handy, so I go often.|
おぼん|おぼんに、かぞくとおはかに行きました。|During Obon, I went to the grave with my family.|
ごせんぞ|おぼんには、ごせんぞがかえってくると言います。|They say the ancestors come back during Obon.|t
おはか|おぼんの前に、おはかをきれいにしましょう。|Let's clean the grave before Obon.|s
ひこうじょう|ひこうじょうで、ともだちをまっています。|I'm waiting for my friend at the airport.|t
ぼんおどり|夏まつりで、ぼんおどりをおどってみたいです。|I want to try Bon dancing at the summer festival.|t
げんき|げんきがないので、ひるねをした方がいいです。|You have no energy, so you'd better take a nap.|d
えき|駅で、ともだちをまっています。|I'm waiting for a friend at the station.|t
しんかんせん|しんかんせんにのってみたいです。|I want to try riding the bullet train.|t
〜という|「すし」と言うたべものを、しっていますか。|Do you know the food called sushi?|t|という
〜っていう|「しんりんよく」っていうことば、しってる？|Do you know the word "shinrinyoku"?|t|っていう
まつり|祭りで、かきごおりを食べたいです。|I want to eat shaved ice at the festival.|s
のる|でんしゃにのるのが好きです。|I like riding trains.|d
どうやって|がっこうまで、どうやって行きますか。|How do you get to school?|
ひとばん/いっぱく|おばあさんのうちに、ひとばんとまりたいです。|I want to stay one night at Grandma's house.|s|ひとばん、いっぱく
おばけ|お化けは、こわくないと思う。|I don't think ghosts are scary.|n
いっかい|日本に、一回行ったことがあります。|I have been to Japan once.|d
なんかいも|このえいがは、何回も見ました。|I've watched this movie many times.|
いちど|一度、うなぎを食べてみたいです。|I want to try eating eel once.|t
こんど|こんど、いっしょにあそびに行きましょう。|Let's go hang out together next time.|s
にちようび|日よう日は、どこにも行かないで、うちにいます。|On Sunday I'm not going anywhere. I'm staying home.|n
ひさしぶり|ひさしぶり！元気だった？|Long time no see! Have you been well?|d
うなぎ|うなぎを食べたことがありますか。|Have you ever eaten eel?|d
たのしみにしています|夏まつりを、たのしみにしています。|I'm looking forward to the summer festival.|t
かきごおり|あついので、かきごおりが食べたいです。|It's hot, so I want to eat shaved ice.|s
〜たこと|日本に行ったことがありますか。|Have you ever been to Japan?|d|たこと
夏まつり|夏まつりで、はなびを見ました。|I watched fireworks at the summer festival.|
ゆうえんち|ゆうえんちに行って、いろいろなものにのりました。|I went to the amusement park and rode lots of rides.|t
お化けやしき|お化けやしきはこわすぎるので、入りたくないです。|The haunted house is too scary, so I don't want to go in.|n
はなび|夏休みに、はなびを見に行きたいです。|I want to go see fireworks during summer vacation.|s
たいかい|からての大会に出ます。|I'm going to compete in the karate tournament.|
あう|あした、駅でともだちに会う。|I'm meeting a friend at the station tomorrow.|d
きいた|そのはなし、先生から聞いた。|I heard that story from the teacher.|d
がっこう|毎日、じてん車でがっこうに行っています。|I go to school by bike every day.|t
ほしい|あたらしいパソコンがほしいです。|I want a new computer.|
むしあつい|夏はむしあついので、外に出たくないです。|Summer is humid, so I don't want to go outside.|n
らいねん|らい年、日本に行ってみたいです。|Next year I want to try going to Japan.|t
ことし|今年は、たくさん本を読みたいです。|This year I want to read lots of books.|s
ひま|ひまなとき、何をしていますか。|What do you do when you're free?|t
どう？どうですか|日本のたべものは、どうですか。|How is Japanese food?||どう？どうですか
たのしい|ともだちとあそぶのは、たのしいです。|Hanging out with friends is fun.|d
いそがしい|いそがしくて、ひるごはんを食べなかった。|I was busy and didn't eat lunch.|n
〜たい・したい|夏休みに、りょこうがしたいです。|I want to take a trip during summer vacation.|s|たい、したい
行ってみたい|おきなわに行ってみたいです。|I want to try going to Okinawa.|t|いってみたい
こうこう|高校で、日本語をべんきょうしています。|I'm studying Japanese in high school.|t
なつやすみ|夏休みは、毎日ねぼうしました。|I overslept every day during summer vacation.|
きょねん|去年、はじめてうなぎを食べました。|Last year I ate eel for the first time.|
よみます|でんしゃの中で、本を読みながら音楽を聞きます。|On the train, I listen to music while reading a book.|s
からだ|体がつかれているので、早くねたいです。|My body is tired, so I want to go to bed early.|s
ひくい|おとうとはせがひくいけど、はしるのがはやい。|My little brother is short, but he runs fast.|d
たべる|やさいを たべる？|Will you eat vegetables?|d
たべない|ぼくは、あさごはんを たべない。|I don't eat breakfast.|n
たべた|きのう、うなぎを たべた。|I ate eel yesterday.|d
たべなかった|けさは、なにも たべなかった。|I didn't eat anything this morning.|n
のまない|ぼくは、コーヒーを のまない。|I don't drink coffee.|n
のんだ|かぜのくすり、のんだ？|Did you take the cold medicine?|d
のまなかった|きのうは、みずを あまり のまなかった。|I didn't drink much water yesterday.|n
どくしょ|どくしょが好きなので、毎週としょかんに行きます。|I like reading, so I go to the library every week.|
こころ|やさしいこころを もっている人が好きです。|I like people who have kind hearts.|t
あんしん|ぼくがうちにかえって、ははは あんしんしました。|Mom was relieved when I got home.|
かきます|ここに、なまえを書かないでください。|Please don't write your name here.|n
ひろい|このこうえんは、ひろくて きれいです。|This park is big and pretty.|
なんめいさま|「何めいさまですか。」「三人です。」|"How many people?" "Three."|
ごちゅうもん|てんいんさんが、ごちゅうもんを聞きました。|The store worker took our order.|
〜にします|のみものは、おちゃにします。|I'll have tea for my drink.||にします
ごちそうする|きょうは、ぼくがごちそうするよ。|Today it's my treat.|d
しんぱいしないで|しんぱいしないで。ぼくは元気だよ。|Don't worry. I'm fine.|n
おかいけい|おかいけいは、レジでおねがいします。|Please pay the bill at the register.|
レジ|レジの前で、まってください。|Please wait in front of the register.|t
ファミレス|ファミレスで、ばんごはんを食べましょう。|Let's eat dinner at a family restaurant.|s
きもち|かなしい気持ちのときは、音楽を聞きます。|When I feel sad, I listen to music.|
にんき|このレストランは、わか者に人気があります。|This restaurant is popular with young people.|
てんき|てんきがいいので、外であそびましょう。|The weather is nice, so let's play outside.|s
ひろしま|広島で、おこのみやきを食べてみたいです。|I want to try okonomiyaki in Hiroshima.|t
かたい|このパンは、かたすぎます。|This bread is too hard.|s
やわらかい|このケーキは、やわらかくて おいしいです。|This cake is soft and delicious.|
〜そう|このカレーは、からそうです。|This curry looks spicy.||そう
〜くなさそう・〜じゃなさそう|このカレーは、からくなさそうです。|This curry doesn't look spicy.||なさそう
よさそう|そのレストラン、よさそうだね。行ってみよう。|That restaurant looks good. Let's try going.|t
Verbstem+〜てみます|日本のおかしを、食べてみます。|I'll try eating Japanese snacks.|t|てみます
コンビニ|コンビニに行かない？|Want to go to the convenience store?|n
パソコン|パソコンで、どうがを見ています。|I'm watching videos on the computer.|t
うります|このお店では、くつを売っていますか。|Does this store sell shoes?|t
がいこくじん|日本には、がいこくじんが たくさん すんでいます。|Lots of foreigners live in Japan.|t
しまぐに|日本は、しまぐにです。|Japan is an island country.|
ちゅうごく|中国に、行ったことがない。|I've never been to China.|n
こくりつ|あには、こくりつの大学に行きたいです。|My older brother wants to go to a public university.|s
しりつ|しりつの高校は、おかねがかかります。|Private high schools cost money.|
たちます|ここに、立たないでください。|Please don't stand here.|n
おなかがペコペコ|おなかがペコペコだから、早く食べよう。|I'm starving, so let's eat soon.|d
おなかがいっぱい|おなかがいっぱいなので、ひるねがしたいです。|I'm full, so I want to take a nap.|s
あまい|このケーキは、あますぎます。|This cake is too sweet.|s
からい|からいカレーを食べて、みずをたくさん飲みました。|I ate spicy curry and drank lots of water.|t
にがい|くすりはにがいけど、飲まなければいけません。|Medicine is bitter, but I have to take it.|n
しょっぱい|このさかなは、ちょっとしょっぱいと思う。|I think this fish is a little salty.|d
すっぱい|このくだものは、すっぱそうです。|This fruit looks sour.|
つめたい|このおちゃは、つめたくて おいしいです。|This tea is cold and tasty.|
なきます|えいがを見て、泣きました。|I watched the movie and cried.|t
なきむし|おとうとは泣きむしで、すぐ泣く。|My little brother is a crybaby and cries right away.|d
あるきます|雨なので、外を歩かないでください。|It's raining, so please don't walk outside.|n
おねがい|ひとつ、おねがいしてもいいですか。|May I ask you a favor?|t
おみせ|このお店で、おかしを買いたいです。|I want to buy snacks at this store.|s
てんいん|わからないことは、てんいんに聞いてください。|Ask the store worker about anything you don't understand.|t
Verbstem+〜ながら|音楽を聞きながら、べんきょうします。|I study while listening to music.|s|ながら
おもいだす|このうたを聞くと、夏休みをおもい出す。|When I hear this song, I remember summer vacation.|d
ひとりぼっち|ひとりぼっちで、ばんごはんを食べました。|I ate dinner all alone.|
しあわせ|家族といっしょにいるとき、しあわせです。|I'm happy when I'm with my family.|d
かなしみ|ともだちと話して、かなしみが少しなくなりました。|After talking with friends, my sadness went away a little.|t
オリンピック|オリンピックを見ながら、ばんごはんを食べました。|I ate dinner while watching the Olympics.|s
がくせいうんどう|むかし、日本でがくせいうんどうがありました。|Long ago, there were student protests in Japan.|
くも|空に、くもがたくさんあります。|There are lots of clouds in the sky.|
ほし|よる、空のほしを見るのが好きです。|I like looking at the stars in the night sky.|d
そら/から|空があおくて、きれいです。|The sky is blue and beautiful.||そら
からて|あには、毎週からてをします。|My older brother does karate every week.|
むく|前を向いて、歩いてください。|Please face forward and walk.|t
まちます|ちょっと、まって！|Wait a second!|t
にいきます|コンビニに、のみものを買いに行きます。|I'm going to the convenience store to buy drinks.|s|にいきます
かいものをします|週末は、ははとかいものをします。|On weekends I go shopping with my mom.|
アイヌじん|アイヌ人は、ほっかいどうにすんでいます。|The Ainu people live in Hokkaido.|t
おきなわじん|おきなわ人のうたを、聞いたことがあります。|I've heard an Okinawan song.|d
ざいにちかんこくじん|ざいにちかんこく人は、日本で生まれた人が多いです。|Many Zainichi Koreans were born in Japan.|d
ハーフ|ぼくのともだちはハーフで、日本語と英語を話します。|My friend is half-Japanese and speaks Japanese and English.|
ばんごはん|ばんごはんを食べないで、ねました。|I went to sleep without eating dinner.|n
よる|よる、おそくまでおきていてはいけません。|You must not stay up late at night.|t
こんや|今夜、いっしょにえいがを見ましょう。|Let's watch a movie together tonight.|s
おかねもち|しょうらい、お金持ちになりたいです。|I want to be rich in the future.|s
もっていきます|雨がふるので、かさを持っていってください。|It's going to rain, so please take an umbrella.|t
もちます|このかばんを、持ちましょうか。|Shall I carry this bag?|s
ひるやすみ|ひるやすみに、外であそびましょう。|Let's play outside at lunch break.|s
そと|そとはさむいので、ジャケットを着てください。|It's cold outside, so please wear a jacket.|t
いってきます|がっこうに行く前に、「いってきます」と言います。|Before I leave for school, I say "I'm leaving."|d
いってらっしゃい|ははは、いつも「いってらっしゃい」と言ってくれます。|Mom always says "See you later" to me.|t
〜てはいけません|としょかんで、話してはいけません。|You must not talk in the library.|t|てはいけません
〜てもいいですか|おてあらいに行ってもいいですか。|May I go to the bathroom?|t|てもいいですか
だめです|「ここで食べてもいいですか。」「だめです。」|"May I eat here?" "No, you may not."|t
カンニングします|テストで、カンニングしないでください。|Please don't cheat on the test.|n
けんかします|きのう、あにとけんかした。|Yesterday I had a fight with my older brother.|d
でます|あさ七時に、うちを出なければいけません。|I have to leave home at seven in the morning.|n
がいらいご|「パソコン」は、がいらいごです。|"Pasokon" is a word that came from a foreign language.|
あさごはん|あさごはんを食べてから、がっこうに行きます。|I eat breakfast and then go to school.|t
けさ|けさは、早起きしました。|I got up early this morning.|
ひるごはん|ひるごはんに、何を食べたいですか。|What do you want to eat for lunch?|s
くろい|くろいくつを、はいています。|I'm wearing black shoes.|t
しろい|しろいシャツを着て、がっこうに行きます。|I wear a white shirt to school.|t
ない-form|あしたは、がっこうに行かない。|I'm not going to school tomorrow.|n|ないけい
〜ないでください|きょうしつで、はしらないでください。|Please don't run in the classroom.|n|ないでください
はかない|あついので、くつしたを はかない。|It's hot, so I'm not wearing socks.|n
すてない|このざっしは、すてないでください。|Please don't throw away this magazine.|n
いかない|あしたは、じゅくに いかない。|I'm not going to cram school tomorrow.|n
ただいま|うちにかえって、「ただいま」と言いました。|I got home and said "I'm home."|t
おかえり（なさい）|「ただいま！」「おかえりなさい。つかれた？」|"I'm home!" "Welcome home. Are you tired?"|d|おかえりなさい
きいろ|黄色のぼうしを かぶっている人が、田中さんです。|The person wearing the yellow hat is Tanaka-san.|t
おふろにはいる|ねる前に、おふろに入る。|I take a bath before bed.|d
かばんにいれる|本を、かばんに入れてください。|Please put the books in your bag.|t
にゅうがく|らい年、高校に入学します。|Next year I'll start high school.|
します|あした、いっしょに べんきょうしましょう。|Let's study together tomorrow.|s
あかい|あかいジャケットを着ています。|I'm wearing a red jacket.|t
あおい|あおい空を見ながら、歩きました。|I walked while looking at the blue sky.|s
ときどき|ときどき、ともだちと えいがを見に行きます。|Sometimes I go to see movies with friends.|s
はきます|くつを、はいてください。|Please put on your shoes.|t
かぶります|あついので、ぼうしを かぶった方がいいです。|It's hot, so you'd better wear a hat.|d
かけます|本を読むとき、めがねを かけます。|I put on glasses when I read.|d
くつ|あたらしいくつを、買いたいです。|I want to buy new shoes.|s
くつした|くつしたを はかないで、くつを はきます。|I wear shoes without socks.|n
ぼうし|きょうしつで、ぼうしを かぶってはいけません。|You must not wear a hat in the classroom.|t
めがね|めがねを かけている人が、ぼくのあにです。|The person wearing glasses is my older brother.|t
みずいろ|水色のドレスが ほしいです。|I want a light blue dress.|
きんいろ|きんいろのとけいは、たかそうです。|The golden clock looks expensive.|
いろいろ|このお店には、いろいろなおかしが あります。|This store has all kinds of snacks.|
きます|あした、ともだちが うちに きます。|My friend is coming to my house tomorrow.|
着ます|パーティーに、何を着たいですか。|What do you want to wear to the party?|s
くるま|ちちは、くるまで かいしゃに行きます。|My dad goes to work by car.|
じてんしゃ|じてん車にのって、こうえんに行きましょう。|Let's ride bikes to the park.|t
せいふく|日本の高校生は、せいふくを着ています。|Japanese high school students wear uniforms.|t
ジャケット|さむいので、ジャケットを持っていきます。|It's cold, so I'll bring a jacket.|t
ドレス|パーティーで、きれいなドレスを着たいです。|I want to wear a pretty dress to the party.|s
シャツ|このシャツは、ちいさすぎます。|This shirt is too small.|s
Tシャツ|夏は、毎日Tシャツを着ています。|In summer I wear a T-shirt every day.|t
トレーナー|さむいので、トレーナーを着た方がいい。|It's cold, so you'd better wear a sweatshirt.|d
あかの|あかのペンで、書かないでください。|Please don't write with the red pen.|n
したぎ|りょこうに、したぎを持っていきます。|I'll bring underwear on the trip.|t
もじ|この文字は、何と読みますか。|How do you read this letter?|
かんじ|毎日、かん字を五つ べんきょうしています。|I'm studying five kanji every day.|t
かいます|コンビニで、おかしを買わないでね。|Don't buy snacks at the convenience store, OK?|n
もしもし|もしもし、田中さんですか。|Hello, is this Tanaka-san?|
する|あした、なにする？|What are you doing tomorrow?|d
くる|あした、うちにくる？|Are you coming to my house tomorrow?|d
またね|「またね！」と言って、うちにかえりました。|I said "See you!" and went home.|t
バイバイ|ともだちに「バイバイ」と言いました。|I said "Bye" to my friend.|
たべます|ひるごはんを食べながら、まんがを読みます。|I read manga while eating lunch.|s
おちゃ|日本のおちゃを、飲んでみたいです。|I want to try drinking Japanese tea.|t
にほんご|日本語で、話しましょう。|Let's talk in Japanese.|s
えいご|あには、英語を おしえています。|My older brother teaches English.|t
いきます|あした、いっしょに としょかんに行きませんか。|Do you want to go to the library together tomorrow?|
りょこう|夏休みに、家族とりょこうしました。|I went on a trip with my family during summer vacation.|
Shortform+の|はしるのが、好きです。|I like running.|d|の
つくる|ばんごはんを つくるのは、たのしい。|Making dinner is fun.|d
あるく（あるきます）|歩くのは、体にいい。|Walking is good for your body.|d|あるく
はしる（はしります）|毎あさ、こうえんを はしっています。|I run in the park every morning.|t|はしる
メールをする（メールをします）|あとで、メールをするね。|I'll text you later.|d|メールをする
あげる（あげます）|ともだちに、おかしを あげる。|I'll give snacks to my friend.|d|あげる
もらう（もらいます）|たんじょうびに、何をもらった？|What did you get for your birthday?|d|もらう
あめ|雨だから、うちで えいがを見よう。|It's raining, so let's watch a movie at home.|d
〜ています(て-form+います)|いま、日本語を べんきょうしています。|I'm studying Japanese right now.|t|ています
まだ|まだ、ひるごはんを食べていません。|I haven't eaten lunch yet.|t
うん|「いっしょに行く？」「うん、行く！」|"Want to go together?" "Yeah, I'll go!"|d
ううん|「もう食べた？」「ううん、まだ。」|"Did you eat already?" "No, not yet."|d
いや|「テレビ見る？」「いや、見ない。」|"Gonna watch TV?" "Nah, I won't."|n
おじゃまします|ともだちのうちに入るとき、「おじゃまします」と言います。|When I go into a friend's house, I say "Thanks for having me."|d
おしょうがつ|お正月に、おじいさんのうちに行きます。|At New Year's, I go to my grandfather's house.|
だいがく|しょうらい、大学で日本語をべんきょうしたいです。|In the future, I want to study Japanese in college.|s
がくせい|がくせいは、毎日べんきょうしなければいけません。|Students have to study every day.|n
ふゆやすみ|ふゆ休みに、なにがしたい？|What do you want to do over winter break?|s
うえ|つくえの うえに、本が あります。|There's a book on the desk.|
した|いすの したに、かばんを おいてください。|Please put your bag under the chair.|t
なか|かばんの なかに、何が入っていますか。|What's inside the bag?|t
もらいます|たんじょうびに、ともだちから本をもらいました。|I got a book from a friend for my birthday.|
あげます|ははに、花をあげたいです。|I want to give flowers to my mom.|s
くれます|あねが、ぼくにケーキをくれました。|My older sister gave me cake.|
いただきます|先生から、おかしをいただきました。|I received snacks from the teacher.|
くださいます|先生が、ぼくに本をくださいました。|The teacher gave me a book.|
やります|毎あさ、いぬに ごはんを やります。|Every morning I give the dog its food.|
さしあげます|こうちょうせんせいに、おくりものを さしあげました。|We gave a gift to the principal.|
たなかさん|田中さんは、どこに すんでいますか。|Where does Tanaka-san live?|t
ちゅうがっこう|おとうとは、中がっこうに かよっています。|My little brother goes to middle school.|t
わたし|わたしは、日本の音楽が好きです。|I like Japanese music.|
だいすき|ぼくは、うなぎが 大すきです。|I love eel.|
ゆうかん|ゆうかんな人は、お化けが こわくない。|Brave people aren't scared of ghosts.|n
まじめ|あねはまじめで、毎日べんきょうしています。|My older sister is hard-working and studies every day.|t
にぎやか|お祭りは、とても にぎやかでした。|The festival was really lively.|
しんせつ|てんいんさんは、とても しんせつでした。|The store worker was very kind.|
ハンサム|あのはいゆうは、ハンサムだと思う。|I think that actor is handsome.|d
たのもしい|あには、たのもしい人です。|My older brother is a dependable person.|
つよい|からての せんしゅは、とても つよいです。|Karate athletes are really strong.|
すき|何のたべものが、好きですか。|What food do you like?|
やすい|このTシャツは やすいので、二まい買いたいです。|This T-shirt is cheap, so I want to buy two.|s
いま|いま、何をしていますか。|What are you doing now?|t
きょう|きょうは ひまなので、えいがを見に行きます。|I'm free today, so I'm going to see a movie.|s
〜にん|クラスに、がくせいが 二十にん います。|There are twenty students in the class.||にん
くち|くちに たべものを入れて、話さないでください。|Don't talk with food in your mouth.|n
〜ひき|うちには、ねこが 二ひき います。|We have two cats at home.||ひき
Adj.＋の|あかいのと あおいの、どっちがいい？|The red one or the blue one, which is better?||あかいの
けいご|先生と話すときは、けいごを使ってください。|Please use polite language when you talk to the teacher.|t
おくりもの|たんじょうびの おくりものを、つつんでください。|Please wrap the birthday present.|t
つつみます|ふろしきで、おくりものを つつみましょう。|Let's wrap the gift in a furoshiki.|s
ふろしき|ふろしきは、とても べんりだと思う。|I think a furoshiki is really useful.|d
じんこう|日本の じんこうは、少なくなっています。|Japan's population is getting smaller.|t
ちから|あには、ちからが とても つよいです。|My older brother is really strong.|
おとこのこ|男の子が、こうえんで はしっています。|A boy is running in the park.|t
おんなのこ|女の子が 三人、あそびに来た。|Three girls came over to play.|d
おとこのひと|あの男の人は、せが たかいです。|That man is tall.|
おんなのひと|あの女の人は、ゆうめいな じょゆうです。|That woman is a famous actress.|
〜てください|ドアを しめてください。|Please close the door.|t|てください
かします|ペンを かしてください。|Please lend me a pen.|t
おしえます|あにが、すうがくを おしえてくれます。|My older brother teaches me math.|t
なに/なん|なにを 食べたい？|What do you want to eat?|s|なに
たんじょうび|たんじょうびに、何が ほしいですか。|What do you want for your birthday?|
どようび|土よう日は、じゅくに行かなくてもいいです。|On Saturday I don't have to go to cram school.|n
うまれました|ぼくは、アメリカで生まれました。|I was born in America.|
にねんせい|いもうとは、小がっこうの 二ねんせいです。|My little sister is in 2nd grade.|
はなみ|はるに、こうえんで はなみを しましょう。|Let's go cherry blossom viewing in the park this spring.|s
つきみ|あきに、家族で つきみを します。|In autumn my family does moon viewing.|
たくさん|まつりで、たくさん 食べました。|I ate a lot at the festival.|
AやBなど|スーパーで、にくや さかななどを 買いました。|At the supermarket I bought meat, fish, and other things.||やなど
ごせいちょう|ごせいちょう、ありがとうございました。|Thank you for listening.|
つち|手が つちで きたないので、あらってください。|Your hands are dirty from the soil, so please wash them.|t
すいようび|水よう日は、ぶかつどうが あります。|I have club activities on Wednesday.|
もくようび|木よう日にテストがあるので、べんきょうしなければいけません。|I have a test on Thursday, so I have to study.|n
きんようび|金よう日のよる、えいがを見に行きましょう。|Let's go see a movie Friday night.|s
らいしゅう|らいしゅう、しゅうがくりょこうに 行きます。|Next week I'm going on the school trip.|
〜たい|しょうらい、かしゅに なりたいです。|In the future, I want to become a singer.|s|たい
〜から|雨だから、うちに いよう。|It's raining, so let's stay home.|d|から
さいじつ|さいじつは、がっこうが 休みです。|There's no school on holidays.|
ぎょうじ|お正月は、日本の 大きい ぎょうじです。|New Year's is a big tradition in Japan.|
みず|うんどうした後で、みずを 飲んでください。|Please drink water after you exercise.|t
さくらのき|さくらの木の下で、はなみを しました。|We did cherry blossom viewing under the cherry tree.|
おかね|おかねを つかいすぎないでください。|Please don't spend too much money.|n
かようび|火よう日に、じゅくに 行っています。|I go to cram school on Tuesdays.|t
ちいさい|このくつは、ちいさすぎます。|These shoes are too small.|s
となり|田中さんの となりに すわってください。|Please sit next to Tanaka-san.|t
あいだ|がっこうと こうえんの あいだに、スーパーが あります。|There's a supermarket between the school and the park.|
まえ|えきの まえで、まっています。|I'm waiting in front of the station.|t
うしろ|ドアの うしろに、かばんを おかないでください。|Please don't put bags behind the door.|n
しょうがっこう|おとうとは、小がっこうに 歩いて行きます。|My little brother walks to elementary school.|t
あかるい|あねは あかるくて、ともだちが 多いです。|My older sister is cheerful and has lots of friends.|
あした|あした、いっしょに はしりましょう。|Let's go running together tomorrow.|s
ひ|ひの そばで、あそんではいけません。|You must not play near fire.|t
にほんじん|日本人の ともだちが ほしいです。|I want a Japanese friend.|
おおきい|大きいこえで、話さないでください。|Please don't talk in a loud voice.|n
なにか|なにか、飲みたいです。|I want to drink something.|s
だれか|だれか、ペンを かしてください。|Someone, please lend me a pen.|t
いつか|いつか、日本に すんでみたい。|Someday I want to try living in Japan.|t
どこか|しゅうまつ、どこか行かない？|Want to go somewhere this weekend?|n
〜ましょう|いっしょに、ひるごはんを 食べましょう。|Let's eat lunch together.|s|ましょう
よてい|しゅうまつは、何も よていが ない。|I have no plans this weekend.|n
ほんや|ほんやで、ざっしを 読んでいます。|I'm reading a magazine at the bookstore.|t
いちがつ|一月は、とても さむいと思う。|I think January is really cold.|d
さんにん|三人で、ゆうえんちに 行きました。|The three of us went to the amusement park.|
よんさい|四さいのとき、はじめて じてん車に のりました。|I rode a bike for the first time when I was four.|
ごさい|五さいの子どもは、まだ かん字を 読まない。|Five-year-olds don't read kanji yet.|n
ろくさい|六さいで、小がっこうに 入学します。|You start elementary school at six.|
あそびます|ひまだから、あそびに 行こう！|I'm free, so let's go hang out!|s
おふろ|おふろに 入ってから、ねます。|I take a bath and then go to bed.|t
はいります|へやに 入っても いいですか。|May I come into the room?|t
のります|ここで、じてん車に のらないでください。|Please don't ride your bike here.|n
もう|もう、ひるごはんを 食べましたか。|Have you already eaten lunch?|
ふります|あしたは、雨が ふると思います。|I think it will rain tomorrow.|d
いちねんせい|一ねんせいの とき、日本語を はじめました。|I started Japanese in my first year.|
さんねんせい|あには 高校の 三ねんせいで、じゅけんが あります。|My older brother is a high school senior and has entrance exams.|
どんな|どんな 音楽を 聞きますか。|What kind of music do you listen to?|
だれ|だれと、えいがを 見に行きたい？|Who do you want to go see a movie with?|s
いつ|いつ、日本に 行きますか。|When are you going to Japan?|
とても|このかきごおりは、とても おいしいです。|This shaved ice is really good.|
まあまあ|テストは、まあまあでした。|The test was so-so.|
あまり|ぼくは、テレビを あまり見ない。|I don't watch TV very much.|n
ぜんぜん|きのうは、ぜんぜん ねなかった。|I didn't sleep at all last night.|n
どこ|どこで、ひるごはんを 食べたいですか。|Where do you want to eat lunch?|s
なん・なに|なにを していますか。|What are you doing?|t|なに
よく|ぼくは、よく としょかんに 行きます。|I often go to the library.|
はじめまして|はじめまして。どうぞ よろしく おねがいします。|Nice to meet you. Please be kind to me.|
こんにちは|こんにちは。お元気ですか。|Hello. How are you?|
こんばんは|こんばんは。ばんごはんは 食べましたか。|Good evening. Have you eaten dinner?|
すみません|すみません、ペンを かしてください。|Excuse me, please lend me a pen.|t
おはよう（ございます）|おはようございます。けさは 早起きしましたか。|Good morning. Did you get up early today?||おはようございます
よろしく（おねがいします）|あたらしい クラスです。よろしく おねがいします。|It's a new class. Please be kind to me.||よろしくおねがいします
おやすみ（なさい）|もう ねます。おやすみなさい。|I'm going to bed now. Good night.||おやすみなさい
（お）げんき（ですか）|ひさしぶり！ お元気ですか。|Long time no see! How are you?||おげんきですか
ありがとう（ございます）|おくりもの、ありがとうございます。|Thank you for the gift.||ありがとうございます
ごめん（なさい）|おそくなって、ごめんなさい。|Sorry I'm late.|t|ごめんなさい
おめでとう（ございます）|たんじょうび、おめでとうございます。|Happy birthday.||おめでとうございます
どうぞ|このおかし、どうぞ 食べてください。|Here, please have some of these snacks.|t
せいと|この学校には、せいとが 五百人 います。|There are five hundred students at this school.|
すんでいます|ぼくは、アメリカに すんでいます。|I live in America.|t
ゆうめい（な）|あの人は、ゆうめいな かしゅです。|That person is a famous singer.||ゆうめいな
にんき（な）|にんきな アニメを、見てみたい。|I want to try watching a popular anime.|t|にんきな
いい|このくつ、いいね。どこで 買ったの？|These shoes are nice. Where did you buy them?|d
よくない|ねぼうするのは、よくないです。|Oversleeping isn't good.|d
あたまがいい|あには あたまがいいけど、よく ねぼうする。|My older brother is smart, but he oversleeps a lot.|d
かっこいい|あの せんしゅは、かっこいいと思う。|I think that athlete is cool.|d
にほん|いつか、にほんに すみたい。|Someday I want to live in Japan.|s
にじゅうしちにち|ぼくのたんじょうびは、三月 にじゅうしち日です。|My birthday is March 27th.|
きいろい|きいろい Tシャツを 買いました。|I bought a yellow T-shirt.|
ちゃいろい|ちゃいろい くつを、はいてみます。|I'll try on the brown shoes.|t
はだ|はだが かゆいので、医者に 行きます。|My skin is itchy, so I'm going to the doctor.|
いろ|何いろが、好きですか。|What color do you like?|
しっています|このうたを、しっていますか。|Do you know this song?|t
しりません|その人の なまえは、しりません。|I don't know that person's name.|
しょうかい|ぼくの かぞくを、しょうかいします。|Let me introduce my family.|
ながい|あねの かみは、ながいです。|My older sister's hair is long.|
みじかい|夏は、かみを みじかくしたいです。|In summer I want to make my hair short.|s
せ|せが たかくなりたいです。|I want to get taller.|s
たかい|あには せがたかくて、バスケが じょうずです。|My older brother is tall and good at basketball.|
ほそい|このペンは、ほそすぎます。|This pen is too thin.|s
ふとい|このペンは ふとくて、書きやすい。|This pen is thick and easy to write with.|s
うで|うでが 痛いので、テニスを しない。|My arm hurts, so I'm not playing tennis.|n
せんしゅ|しょうらい、サッカーの せんしゅに なりたい。|In the future, I want to be a soccer player.|s
かしゅ|このかしゅの うたを、何回も 聞きました。|I've listened to this singer's songs many times.|
はいゆう|あの はいゆうは、とても にんきが あります。|That actor is really popular.|
じょゆう|日本の じょゆうに、会ってみたいです。|I'd like to meet a Japanese actress.|t
あたま|あたまが 痛いので、くすりを 飲みます。|My head hurts, so I'll take medicine.|
かお|毎あさ、かおを あらいます。|I wash my face every morning.|
め|めが 痛いので、テレビを 見ない方がいい。|Your eyes hurt, so you'd better not watch TV.|n
はな|かぜを ひいて、はなが 痛い。|I caught a cold and my nose hurts.|t
みみ|みみで、よく 聞いてください。|Please listen carefully with your ears.|t
は|ごはんの 後で、はを みがきましょう。|Let's brush our teeth after eating.|s
て|手を あらってから、食べてください。|Please wash your hands before you eat.|t
あし|あしが 痛いので、はしらない。|My leg hurts, so I'm not running.|n
おなか|おなかが 痛いので、がっこうを 休みたいです。|My stomach hurts, so I want to stay home from school.|s
かみ（のけ）|かみを かわかさないで、ねては いけません。|Don't go to bed without drying your hair.|n|かみのけ
きれい（な）|へやを、きれいに してください。|Please clean your room.|t|きれいな
むずかしい|かん字は むずかしいけど、たのしい。|Kanji are hard, but fun.|
かんたん（な）|このテストは、かんたんだと思った。|I thought this test was easy.|d|かんたんな
やさしい|先生は、とても やさしいです。|The teacher is really nice.|
いじわる（な）|いじわるな人と、あそびたくない。|I don't want to hang out with mean people.|n|いじわるな
にぎやか（な）|とうきょうは、にぎやかな まちです。|Tokyo is a lively city.||にぎやかな
しずか（な）|としょかんでは、しずかに してください。|Please be quiet in the library.|t|しずかな
たいへん（な）|しゅくだいが たくさん あって、たいへんです。|I have lots of homework, so it's tough.|t|たいへんな
あたらしい|あたらしい くつを はいて、がっこうに 行きました。|I wore my new shoes to school.|t
ふるい|このパソコンは、ふるすぎます。|This computer is too old.|s
せまい|ぼくの へやは、せまいです。|My room is cramped.|
きたない|きたない手で、食べないでください。|Please don't eat with dirty hands.|n
かもく|何の かもくが、いちばん 好きですか。|Which school subject do you like best?|
こくご|こくごの じかんに、本を 読みました。|We read a book in language arts.|
すうがく|すうがくは、かんたんだと思う。|I think math is easy.|d
かがく|かがくの テストのために、べんきょうしています。|I'm studying for the science test.|t
しゃかい|しゃかいの じかんに、日本の れきしを ならっています。|In social studies we're learning Japanese history.|t
びじゅつ|びじゅつの じかんに、えを かきました。|I drew a picture in art class.|
たいいく|たいいくで、うんどうじょうを はしりました。|In P.E. we ran on the field.|
がいこくご|がいこくごを、ふたつ 話したいです。|I want to speak two foreign languages.|s
やすみじかん|やすみじかんに、ともだちと 話しましょう。|Let's talk with friends at break time.|s
リュック|あたらしい リュックを、買ってもいいですか。|May I buy a new backpack?|t
かばん|かばんの中に、ペンが ありません。|There's no pen in my bag.|
つくえ|つくえの うえで、ねないでください。|Please don't sleep on the desk.|n
いす|いすに すわって、まってください。|Please sit in the chair and wait.|t
こくばん|こくばんの 字を、ノートに 書きましょう。|Let's copy the words on the blackboard into our notebooks.|s
ホワイトボード|ホワイトボードに、なまえを 書いてください。|Please write your name on the whiteboard.|t
まど|まどを あけても いいですか。|May I open the window?|t
ドア|ドアを、しめないでください。|Please don't close the door.|n
ごみばこ|ごみは、ごみばこに すててください。|Please throw trash in the trash can.|t
とけい|とけいを 見ると、もう 八じでした。|I looked at the clock, and it was already eight.|d
なふだ|なふだを、わすれないでください。|Please don't forget your name tag.|n
せいとてちょう|せいとてちょうを、よく 読んでください。|Please read the student handbook carefully.|t
ここ|ここで、まっていてください。|Please wait here.|t
そこ|そこに、かばんを おいてください。|Please put your bag there.|t
あそこ|あそこに、コンビニが あります。|There's a convenience store over there.|
プール|夏は、プールで およぎたい。|In summer I want to swim in the pool.|s
ロッカー|ロッカーに、かばんを 入れましょう。|Let's put our bags in the lockers.|s
げたばこ|げたばこに、くつを 入れてください。|Please put your shoes in the shoe locker.|t
しょくどう|しょくどうで、ひるごはんを 食べます。|I eat lunch in the cafeteria.|
こうどう|こうどうで、にゅうがくしきが あります。|The entrance ceremony is in the auditorium.|
うんどうじょう|うんどうじょうで、サッカーを しています。|They're playing soccer on the field.|t
おてあらい|おてあらいは、どこですか。|Where is the bathroom?|
きょうしつ|きょうしつで、はしっては いけません。|You must not run in the classroom.|t
としょしつ|としょしつで、本を 読みながら まちます。|I'll wait in the library room while reading a book.|s
しょくいんしつ|しょくいんしつに、先生が います。|The teacher is in the staff office.|
たいいくかん|雨なので、たいいくかんで うんどうします。|It's raining, so we'll exercise in the gym.|
こうちょうせんせい|こうちょうせんせいが、こうどうで 話しました。|The principal spoke in the auditorium.|
〜から〜まで|がっこうは、八じから 三じまでです。|School is from eight to three.||からまで
にゅうがくしき|にゅうがくしきで、あたらしい せいふくを 着ました。|I wore my new uniform to the entrance ceremony.|
そつぎょうしき|そつぎょうしきで、ははが 泣きました。|My mom cried at the graduation ceremony.|
〜やすみ|夏やすみに、何を したいですか。|What do you want to do over summer break?|s|やすみ
はる|はるは、さくらが きれいです。|In spring the cherry blossoms are pretty.|
なつ|なつは あついので、かきごおりを 食べます。|Summer is hot, so I eat shaved ice.|
あき|あきは すずしくて、気もちが いいです。|Fall is cool and feels nice.|
ふゆ|ふゆは さむいので、外に 出たくない。|Winter is cold, so I don't want to go outside.|n
しゅうがくりょこう|しゅうがくりょこうで、広島に 行きたいです。|I want to go to Hiroshima on the school trip.|s
たいいくさい|たいいくさいで、はしりました。|I ran at the sports festival.|
ぶんかさい|ぶんかさいで、うたを うたいました。|We sang a song at the culture festival.|
じゅけん|じゅけんが あるので、毎日 べんきょうしなければいけません。|I have entrance exams, so I have to study every day.|n
バス|バスを、まっています。|I'm waiting for the bus.|t
でんしゃ|でんしゃの中で、食べては いけません。|You must not eat on the train.|t
あるいて|がっこうまで、あるいて 行きます。|I walk to school.|t
デート|しゅうまつ、デートに 行きました。|I went on a date this weekend.|
パーティー|たんじょうびの パーティーに 来てください。|Please come to my birthday party.|t
ならいごと|ならいごとは、ピアノと からてです。|My lessons are piano and karate.|
どこにも|きのうは、どこにも 行かなかった。|I didn't go anywhere yesterday.|n
としょかん|としょかんで、べんきょうしましょう。|Let's study at the library.|s
かいしゃ|ちちは、かいしゃで はたらいています。|My dad works at a company.|t
じゅく|きょうは、じゅくに 行きたくない。|I don't want to go to cram school today.|n
レストラン|レストランで、ばんごはんを 食べたい。|I want to eat dinner at a restaurant.|s
デパート|デパートで、ははに おくりものを 買いました。|I bought a gift for my mom at the department store.|
スーパー|スーパーに、やさいを 買いに 行きます。|I'm going to the supermarket to buy vegetables.|s
こうえん|こうえんで、いぬと あそんでいます。|I'm playing with the dog in the park.|t
かえります|雨が ふる前に、うちに かえりましょう。|Let's go home before it rains.|s
いえ|いえの 前に、くるまが あります。|There's a car in front of the house.|
うち|うちに かえって、ひるねを した。|I went home and took a nap.|t
そのあと|ばんごはんを 食べました。そのあと、テレビを 見ました。|I ate dinner. After that, I watched TV.|
ほん|ほんを 読むのが、好きです。|I like reading books.|d
ざっし|ざっしを 読みながら、まちます。|I'll wait while reading a magazine.|s
まんが|まんがを 読んでも いいですか。|May I read manga?|t
ききます|毎日、日本の 音楽を ききます。|I listen to Japanese music every day.|
おんがく|おんがくを 聞かないで、べんきょうします。|I study without listening to music.|n
え|この えは、だれが かいたの？|Who drew this picture?|d
レポート|あしたまでに、レポートを 書かなければ いけません。|I have to write a report by tomorrow.|n
ともだち|ともだちと、ゆうえんちに 行きました。|I went to the amusement park with friends.|
〜じ|毎あさ、七じに おきます。|I get up at seven every morning.||じ
〜ふん、〜ぷん|がっこうまで、十五ふん かかります。|It takes fifteen minutes to school.||ふん、ぷん
ごぜん|ごぜん 九じに、駅で まっています。|I'll be waiting at the station at 9 a.m.|t
ごご|ごご 三じに、ともだちに 会います。|I'm meeting a friend at 3 p.m.|
おきます|あしたは、六じに おきなければ いけません。|I have to get up at six tomorrow.|n
ねます|十じに、ねましょう。|Let's go to bed at ten.|s
べんきょう|としょかんで、べんきょうしています。|I'm studying at the library.|t
ぶかつどう|ぶかつどうは、何を していますか。|What club are you in?|t
メール|ともだちから、メールが 来た。|I got a text from a friend.|d
みます|あとで、どうがを 見ましょう。|Let's watch videos later.|s
テレビ|テレビを 見ながら、ごはんを 食べては いけません。|You must not eat while watching TV.|t
えいが|えいがを 見に 行かない？|Want to go see a movie?|n
どうが|どうがを 見すぎました。|I watched too many videos.|s
アニメ|日本の アニメを 見て、日本語を べんきょうしています。|I'm studying Japanese by watching Japanese anime.|t
いいですねえ|「いっしょに えいがを 見に 行きませんか。」「いいですねえ。」|"Want to go see a movie together?" "Sounds good!"|
〜はちょっと。。|「うなぎを 食べませんか。」「うなぎは ちょっと…」|"Want to eat eel?" "Eel is a little..."||は、ちょっと
どうですか|あしたは、どうですか。|How about tomorrow?|
げつようび|げつようびに、テストが あります。|There's a test on Monday.|
にく|にくは、あまり 食べない。|I don't eat much meat.|n
さかな|さかなを 食べるのが、好きです。|I like eating fish.|d
やさい|やさいを 食べなければ いけません。|You have to eat your vegetables.|n
くだもの|あさごはんに、くだものを 食べます。|I eat fruit for breakfast.|
ごはん|ごはんですよ！ 手を あらってください。|Dinner's ready! Please wash your hands.|t
おかし|おかしを、食べすぎないでください。|Please don't eat too many snacks.|n
ようちえんせい|おとうとは、ようちえんせいです。|My little brother is in preschool.|
しょうがくせい|しょうがくせいの とき、からてを ならっていました。|When I was in elementary school, I took karate.|t
ちゅうがくせい|日本の ちゅうがくせいは、せいふくを 着ています。|Japanese middle schoolers wear uniforms.|t
こうこうせい|こうこうせいに なって、いそがしく なりました。|I got busy when I became a high schooler.|t
だいがくせい|あには、だいがくせいです。|My older brother is a college student.|
〜ねんせい|なんねんせいですか。|What grade are you in?||ねんせい
しごと|ちちの しごとは、医者です。|My dad's job is doctor.|
アルバイト|あねは、コンビニで アルバイトを しています。|My older sister works part-time at a convenience store.|t
そして|あさごはんを 食べました。そして、がっこうに 行きました。|I ate breakfast. Then I went to school.|
でも|日本語は むずかしい。でも、たのしい。|Japanese is hard. But it's fun.|
〜がつ|ぼくは、三がつに 生まれました。|I was born in March.||がつ
〜にち、〜か|たんじょうびは、なんにちですか。|What day is your birthday?||にち、か
いっさい|この いぬは、いっさいです。|This dog is one year old.|
にさい|にさいの 子どもは、よく 泣きます。|Two-year-olds cry a lot.|
さんさい|さんさいの おとうとが、泣いています。|My three-year-old brother is crying.|t
ななさい|ななさいの とき、日本に 行きました。|I went to Japan when I was seven.|
はっさい|はっさいの いもうとは、まんがが 好きです。|My eight-year-old sister likes manga.|
きゅうさい|きゅうさいの とき、はじめて ひこうきに のりました。|I rode a plane for the first time when I was nine.|
じゅっさい|おとうとは、じゅっさいに なりました。|My little brother turned ten.|
じゅういっさい|じゅういっさいの たんじょうびに、パーティーを しました。|I had a party for my eleventh birthday.|
はたち|はたちに なったら、なにを したい？|What do you want to do when you turn twenty?|s
おかあさん|おかあさんは、お元気ですか。|How is your mother?|
おとうさん|田中さんの おとうさんは、医者です。|Tanaka-san's father is a doctor.|
おねえさん|おねえさんは、なんさいですか。|How old is your older sister?|
おにいさん|おにいさんは、だいがくせいですか。|Is your older brother a college student?|
いもうとさん|いもうとさんは、なんねんせいですか。|What grade is your little sister in?|
おとうとさん|おとうとさんも、からてを していますか。|Does your little brother do karate too?|t
おじいさん|おじいさんに、会いに 行きたいです。|I want to go see my grandfather.|s
おばあさん|おばあさんの うちで、ごはんを 食べました。|I ate dinner at my grandmother's house.|
〜さい|「なんさいですか。」「十六さいです。」|"How old are you?" "Sixteen."||さい
こちら|こちらは、ぼくの ははです。|This is my mother.|
これ|これは、ぼくの かばんです。|This is my bag.|
それ|それは、なんですか。|What is that?|
あれ|あれは、ひこうきですか。|Is that a plane over there?|
ちち|ちちは、毎あさ はしっています。|My dad runs every morning.|t
はは|ははが、カレーを 作ってくれました。|My mom made curry for me.|t
あに|あには、こうこうせいです。|My older brother is a high schooler.|
あね|あねと、かいものに 行きました。|I went shopping with my older sister.|
いもうと|いもうとは、ねこが 大すきです。|My little sister loves cats.|
おとうと|おとうとと、けんか しないでね。|Don't fight with your little brother, OK?|n
なにじん|あの人は、なにじんですか。|What nationality is that person?|
アメリカじん|ぼくは、アメリカじんです。|I'm American.|
なにご|ブラジルでは、なにごを 話しますか。|What language do they speak in Brazil?|
はなします|日本語で、はなしましょう。|Let's speak in Japanese.|s
はなしません|ちちは、日本語を はなしません。|My dad doesn't speak Japanese.|
ちょっと|ちょっと、まってください。|Please wait a moment.|t
じょうず|あねは、えを かくのが じょうずです。|My older sister is good at drawing.|d
そんなことないです|「日本語、じょうずですね。」「そんなことないです。」|"Your Japanese is good." "Oh, that's not true."|
ぐあいがわるい|ぐあいが わるいので、うちで ねています。|I feel sick, so I'm lying down at home.|t
ねむい|ねむいので、早く ねたいです。|I'm sleepy, so I want to go to bed early.|s
たべもの|好きな たべものは、なんですか。|What's your favorite food?|
ちゅうごくご|ちゅうごくごは、むずかしいと思う。|I think Chinese is hard.|d
スペインご|スペインごを、ちょっと 話します。|I speak a little Spanish.|
おはようございます|先生、おはようございます。|Good morning, teacher.|
おはよう|おはよう！ よく ねた？|Morning! Did you sleep well?|d
さようなら|先生、さようなら。また あした。|Goodbye, teacher. See you tomorrow.|
じゃあね|じゃあね、また あした。|Bye, see you tomorrow.|
おやすみ|おやすみ。また あしたね。|Night. See you tomorrow.|
おやすみなさい|おかあさん、おやすみなさい。|Good night, Mom.|
ありがとう|ペンを かしてくれて、ありがとう。|Thanks for lending me a pen.|t
ありがとうございます|おしえてくださって、ありがとうございます。|Thank you for teaching me.|t
どういたしまして|「ありがとう。」「どういたしまして。」|"Thank you." "You're welcome."|
あついです|あついですね。みずを 飲みましょう。|It's hot, isn't it? Let's drink some water.|s
さむいです|さむいです。ジャケットを 着たいです。|It's cold. I want to put on a jacket.|s
すずしいです|あきは、すずしいです。|Fall is cool.|
あたたかいです|きょうは、あたたかいですね。|It's warm today, isn't it?|
いいてんきです|いいてんきですね。こうえんに 行こう。|It's nice weather. Let's go to the park.|d
あめです|あめですね。うちで あそびましょう。|It's raining. Let's play inside.|s
そうですね|「いい てんきですね。」「そうですね。」|"Nice weather, isn't it?" "Yes, it is."|
ぼく|ぼくは、日本語を べんきょうしています。|I'm studying Japanese.|t
なまえ|おなまえは、なんですか。|What's your name?|
どうぞよろしく|はじめまして。どうぞ よろしく。|Nice to meet you. Please be good to me.|
どうぞよろしくおねがいします|はじめまして。どうぞ よろしく おねがいします。|Nice to meet you. I look forward to working with you.|
せんせい|わからない ときは、せんせいに 聞いてください。|When you don't understand, ask the teacher.|t
〜さん|田中さんは、やさしい 人です。|Tanaka-san is a kind person.||さん
〜くん|田中くん、いっしょに かえろう。|Tanaka-kun, let's walk home together.|d|くん
はい|「日本語、好き？」「はい、好きです。」|"Do you like Japanese?" "Yes, I do."|
いいえ|「ねむいですか。」「いいえ、元気です。」|"Are you sleepy?" "No, I'm wide awake."|
`;
