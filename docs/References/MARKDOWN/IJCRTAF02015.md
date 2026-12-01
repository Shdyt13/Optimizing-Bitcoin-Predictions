---
source_file: "IJCRTAF02015.pdf"
processed_at: "2026-11-30T08:08:42Z"
page_count: 7
raw_tokens: 5669
markdown_tokens: 3485
token_savings_percent: 38.53
total_chunks: 9
---

<!-- CHUNK 1 | Section: **Bitcoin Price Prediction Using LSTM** | Tokens: 487 -->
# **Bitcoin Price Prediction Using LSTM**  
**Prof. Pritam Ahire** <sup>**1**</sup> **, Swapnali Gaikwad** <sup>**2**</sup> **, Sakshi Biradar** <sup>**3**</sup> **, Shivani Jadhav** <sup>**4**</sup> **,**  
Department of Computer Engineering <sup>(1,2,3,4)</sup>  
Nutan Maharashtra Institute of Engineering and Technology, Pune, Maharashtra <sup>(1,2,3,4)</sup>  
**_Abstract -_** Cryptocurrency stands as a digital representation of
value, existing purely in the digital realm, free from any
physical form or centralized control. All transactions are
made electronically. Cryptocurrency is a valuable asset that
transcends traditional notions of physical currency, existing
solely in digital formats within decentralized connectivity.
Here we highlight the difference between fiat currency,
which is decentralized and free of third-party intervention, and  
The digital cryptocurrency Bitcoin operates on an online
decentralized network and does not rely on a government or legal
system as it relies heavily on peer-to-peer network connectivity
and cryptography to ensure integrity. This “trustless” system
makes it easier to trade goods and services at lower costs [1].
Since the market is new, existing studies on forecasting this
market are limited. A study shows that Google Trends data and
the number of Bitcoin-related tweets on Twitter correlate well
with the price of Bitcoin and can therefore predict the value of
Bitcoin[19]. Another study used Bayesian regression (a binary
distribution algorithm) to predict Bitcoin's price change, and
when combined with trading strategies[17], the predictions were
nearly 200% better in less than 2 months. In the ever-progressing
principality of economics, cryptocurrency has emerged as a
disruptive force, with Bitcoin leading the pack as the most  
prominent and widely traded digital asset. As Bitcoin continues
to achieve grip among investors, traders, and mainstream
adoption, the ability to forecast its price accurately becomes
increasingly valuable. Predicting Bitcoin's price movements is
not only a challenging task but also a highly lucrative
opportunity for individuals and institutions seeking to capitalize
on the volatility and potential returns of the cryptocurrency

---

<!-- CHUNK 2 | Section: **Bitcoin Price Prediction Using LSTM** | Tokens: 484 -->
increasingly valuable. Predicting Bitcoin's price movements is
not only a challenging task but also a highly lucrative
opportunity for individuals and institutions seeking to capitalize
on the volatility and potential returns of the cryptocurrency
market[13].The project "Bitcoin Price Prediction using LSTM"  
prices along with relevant features such as trading amount,
market view, and technical index, the task is to build a predictive
model that can predict the fourth-coming value of Bitcoin with
a high degree of accuracy.A prediction model that can
effectively capture the highly erratic and uncertain identity of
the virtual currency market, as well as accurately incorporate
both quantitative and non quantitative factors that can influence
the price of Bitcoin.  
III. ALGORITHM  
Long Short-Term Memory (LSTM) Network :
Long Short-Term Memory (LSTM) networks have achieved
significant popularity in the field of time series forecasting,
including Bitcoin price prediction, due to their capacity to
capture long-range interconnections and handle sequential data  
**IJCRTAF02015** **[International Journal of Creative Research Thoughts (IJCRT) www.ijcrt.org](http://www.ijcrt.org/)** **1**  
accurately[22]. In the circumstances of Bitcoin price prediction,
LSTM networks offer a promising approach to model the
complex and nonlinear relationships present in cryptocurrency
markets[14]. LSTM networks are a type of recurrent neural
network (RNN) architecture developed to address the vanishing
gradient problem, which often obstructs the training of
traditional RNNs on long sequences of data[21]. The LSTM
architecture introduces dedicated storage units and gating
mechanisms that enable the network’s ability to choose what
information to retain or discard information over time, making
them perfectly-suited for modeling sequential facts with longrange dependencies[4].  
LSTM is a sort of RNN that is developed to address the vanishing
gradient issue that may arise in standard RNN[18]. It does this by
presenting three gating components that control the stream of
data through the input gate, forget gate and the output gate.  
from the cell state should be revealed to the next
hidden state. It influence the result of the LSTM cell
based on the present input alongside the preceding
hidden state.  
For Bitcoin price forecasting, LSTM networks are trained using

---

<!-- CHUNK 3 | Section: **Bitcoin Price Prediction Using LSTM** | Tokens: 474 -->
from the cell state should be revealed to the next
hidden state. It influence the result of the LSTM cell
based on the present input alongside the preceding
hidden state.  
For Bitcoin price forecasting, LSTM networks are trained using
historical price data alongside pertinent factors like trading
volume, investor sentiment, and technical analysis indicators. By
learning patterns and relationships from past price movements,
the LSTM model can then make predictions about future Bitcoin
prices[9].  
IV. MATHEMATICAL MODELS  
Step 1: Choose How Much Previous Data It Should Remember
The first phase in the LSTM is to choose which data should be
deleted from the cell in that specific time interval. The sigmoid
function determines this. It presents at the past state (ht-1)
parallel with the current work and computes the function,refer
Equation 1[12].
Deliberate the following two sentences:
Let the yield of h(t-1) be “Alia excels in Physics.David, on the
contrary, excels in Chemistry.”
Let the current input at x(t) be “David plays football good.
"Recently during our phone conversation, he mentioned that he
had been the captain of his college football team."The forget gate
understand there can be a alter in environment after experiencing
the first full halt . It compares with the current input sentence at  
Equation 2  
Step 3: Choose which Portion of the Current Cell State produces
it to the yield.
The third step is to choose what the yield will be. First, we run a
sigmoid layer, which chooses which parts of memory state
produces to the yield . Next, we utilize the hyperbolic tangent
(tanh) function to adjust the memory state, restricting values
between -1 and 1, and amplify it based on the output from the
sigmoid gate, refer Equation 3[12].  
**IJCRTAF02015** **[International Journal of Creative Research Thoughts (IJCRT) www.ijcrt.org](http://www.ijcrt.org/)** **71**  
Equation 3  
V. PROPOSED METHODOLOGY  
1. User Registration and Login  
User will register with his/her personal information.  
Data will be saved in database.

---

<!-- CHUNK 4 | Section: **Bitcoin Price Prediction Using LSTM** | Tokens: 468 -->
Equation 3  
V. PROPOSED METHODOLOGY  
1. User Registration and Login  
User will register with his/her personal information.  
Data will be saved in database.  
Once register user can login with emailed and  
Fig 1. Use Case Diagram  
Today Bitcoin is a safe and profitable investment. These are
allowed as a limit to how much customers can access their
computers to record and record Bitcoin transactions. Trading of
Bitcoins in various currencies is carried out in other offices,
where "buy" or "sell" requests are placed in the order e-book.
“Buy” or “bid” indicates the intention to purchase a particular
measure of Bitcoin at a low price, while “bid” or “ask” indicates
the expectation to bid a particular measure of Bitcoin at a certain
price[17]. This change is accomplished by coordinating the
requested price, from the preparation of e-books to the effective
exchange between client and providers.  
representing various lag intervals—such as minute, hour, day,  
week, and month on the x-axis.  
B) Train-Test Split: Following lag plot analysis, the data is split  
into training and testing sets. Typically, a portion of the dataset  
(e.g., 60 data samples) is reserved for testing, while the leftover  
samples are employed to train the model. A graph illustrating the  
train-test split is generated to visualize the arrangement of data  
between the two sets.  
C) Scaling: Prior to model training, it's essential to scale the  
data ensuring that all features maintain a comparable  
scale.However, scaling must be performed after the train-test  
split to prevent data seepage from the test set to the training set,  
which could adversely affect model performance. Scaling the  
**IJCRTAF02015** **[International Journal of Creative Research Thoughts (IJCRT) www.ijcrt.org](http://www.ijcrt.org/)** **72**  
data helps normalize the input features and improve the  
convergence of the training process.  
D) Data Generator: A data generator function is created to  
prepare the data for feeding into the LSTM model. This function  
frames the input data by defining a "lookback" period, which

---

<!-- CHUNK 5 | Section: **Bitcoin Price Prediction Using LSTM** | Tokens: 476 -->
D) Data Generator: A data generator function is created to  
prepare the data for feeding into the LSTM model. This function  
frames the input data by defining a "lookback" period, which  
determines the window size for predicting the current day's data  
based on the previous days' observations[8]. The input sequence  
is split into windows of data suitable for training the LSTM  
model.  
E) Restructuring Input into a 3D Tensor: For LSTM models,  
the input data should be restructured into a three-dimensional  
tensor comprising samples, timesteps, and features. Samples  
represent the number of data points, timesteps indicate the  
Fig 3 : Information of bitcoin  
This figure represents the basic information about the bitcoin.  
Fig 4: Live Pricing  
This figure represents live pricing of the bitcoin.  
Fig 6: One Month Forecasting  
This figure represents the prediction of bitcoin for one month.  
**IJCRTAF02015** **[International Journal of Creative Research Thoughts (IJCRT) www.ijcrt.org](http://www.ijcrt.org/)** **73**  
VIII. CONCLUSIONS  
In conclusion, the field of Bitcoin price prediction presents both
challenges and chances for stakeholders in the cryptocurrency
market. Through the application of machine learning techniques,
particularly LSTM networks, this project endeavors to harness
the power of data-driven insights to predict the forthcoming
price fluctuations of Bitcoin . By analyzing historical price data,
along with a plethora of relevant features such as trade volume,
market outlook, and technical analyses, the LSTM model aims
to capture the complex and nonlinear relationships inherent in
cryptocurrency markets. Through its ability to learn from past
recognizing patterns and adjusting to evolving market conditions
dynamics, the LSTM network offers a promising approach to
predicting Bitcoin prices with a high degree of accuracy
.However, it is crucial to accept the inherent uncertainty and
volatility of cryptocurrency markets, which pose significant  
allocations, and manage risk exposure effectively. Traders
leverage price predictions to develop trading strategies that
capitalize on short-term price movements. By anticipating price
trends, traders can execute timely buy and sell orders to
maximize profits and minimize losses in cryptocurrency
markets[14]. Bitcoin price prediction aids in risk management

---

<!-- CHUNK 6 | Section: **Bitcoin Price Prediction Using LSTM** | Tokens: 486 -->
capitalize on short-term price movements. By anticipating price
trends, traders can execute timely buy and sell orders to
maximize profits and minimize losses in cryptocurrency
markets[14]. Bitcoin price prediction aids in risk management
by providing insights into the potential volatility and uncertainty
of cryptocurrency markets. Investors and financial institutions
can use these predictions to hedge against market risks, diversify
their portfolios, and protect their investments. Predictions can be
used in conjunction with sentiment analysis of news articles,
social media posts, and market trends to know market sentiment.
Comprehending market sentiment aids investors and traders in
evaluating the prevailing mood and outlook of the market,
factors that can significantly impact price fluctuations.
Automated  trading algorithms utilize price  forecasts to  
autonomously execute trades, circumventing the need for human
intervention [20]. These algorithms examine market data in realtime, identify trading opportunities based on predicted price
fluctuations, and execute trades at a advantageous prices and
times.Exchange platforms use price predictions to provide users
with real-time price information, market analysis, and trading
signals[12]. These platforms offer tools and features that
empower users to make well-informed trading choices and
manage their cryptocurrency assets effectively.Price predictions
serve as inputs for the valuation and pricing of financial
derivatives such as futures, options, and swaps based on Bitcoin.
Derivative products allow investors to speculate on the future
price of Bitcoin or hedge against price fluctuations, contributing
to market liquidity and risk management.Wealth managers and
institutional investors use price predictions to optimize their
cryptocurrency investment portfolios. By incorporating
predictions into their asset allocation strategies, they aim to
achieve diversification, maximize returns, and minimize  
involves delving into advanced techniques, optimization
strategies, and model architectures to improve prediction
performance. By exploring the latest developments in LSTM
and deep learning research, we aim to refine our understanding
and implementation of these techniques for more effective
Bitcoin price forecasting.Future research can focus on
integrating progressive machine learning techniques, such as
deep learning models to enhance the accuracy and robustness of
Bitcoin price prediction. These models may better capture
complex patterns and temporal dependencies in cryptocurrency
markets.The incorporation of alternative data sources beyond
historical price and trading volume, such as social media
sentiment, blockchain analytics, macroeconomic indicators, and

---

<!-- CHUNK 7 | Section: **Bitcoin Price Prediction Using LSTM** | Tokens: 475 -->
complex patterns and temporal dependencies in cryptocurrency
markets.The incorporation of alternative data sources beyond
historical price and trading volume, such as social media
sentiment, blockchain analytics, macroeconomic indicators, and
geopolitical events, can improve the predictive power of models.
Exploration in this domain can delve into pioneering ways to
collect, process, and integrate diverse data streams for more  
**IJCRTAF02015** **[International Journal of Creative Research Thoughts (IJCRT) www.ijcrt.org](http://www.ijcrt.org/)** **74**  
holistic market analysis.Real-time prediction models that
continuously ingest and analyze incoming data streams can
enable adaptive and responsive decision-making in dynamic
cryptocurrency markets. Future research can focus on
developing models that adjust to evolving market dynamics in
real-time and provide timely predictions and insights to users.
Collaboration between experts from diverse disciplines,
including finance, computer science, economics, and data
science, can foster interdisciplinary research initiatives aimed at
advancing the state-of-the-art in Bitcoin price prediction. Such
collaborations can leverage expertise from different fields
Addressing intricate challenges and formulating innovative
solutions. The development of user-friendly prediction platforms
and tools that exploit machine learning models to offer
actionable insights and decision support for investors, traders,
and analysts can enhance accessibility and usability..  
“Bitcoin Trading via Machine Learning Algorithms”, Stanford:  
Department of Computer Science, Stanford University, 2015  
[6] P. DeVries, “An Analysis of Cryptocurrency, Bitcoin, and  
the Future”, Oct. 2016.  
[7] Sin, Edwin & Wang, Lipo. (2017). Bitcoin price prediction  
using ensembles of neural networks.  
[8] Hota HS, Handa R & Shrivas AK, “Time Series Data  
Prediction Using Sliding Window Based RBF Neural Network”,  
International Journal of Computational Intelligence Research,  
2017.  
[9] John Mern1; Spenser Anderson1 ; John Poothokaran1,a  
Using Bitcoin Ledger Network to Predict the Price of Bitcoin  
[10] L. Pust, “The future of money: How Bitcoin and its  
underlying Blockchain technology could affect the financial  
sector,” 2017.

---

<!-- CHUNK 8 | Section: **Bitcoin Price Prediction Using LSTM** | Tokens: 432 -->
Using Bitcoin Ledger Network to Predict the Price of Bitcoin  
[10] L. Pust, “The future of money: How Bitcoin and its  
underlying Blockchain technology could affect the financial  
sector,” 2017.  
[11] Siddhi Velankar,Sakshi,Valecha,Shreya Maji, aBitcoin  
Price Prediction using Machine Learninga,20thInternational  
Conference on Advanced Communication  
Technology(ICACT)2018.  
Recurrent Neural Network Based Bitcoin Price Prediction by  
Twitter Sentiment Analysis,2018  
[17] D. C. A. Mallqui and R. A. S. Fernandes, “Predicting the  
direction, maximum, minimum and closing prices of daily  
Bitcoin exchange rate using machine learning techniques and  
models”, Feb. 2019.  
[18] S. Lahmiri and S. Bekiros, “Cryptocurrency forecasting  
with deep learning chaotic neural networks” Chaos Solitons  
Fractals, Jan. 2019.  
**IJCRTAF02015** **[International Journal of Creative Research Thoughts (IJCRT) www.ijcrt.org](http://www.ijcrt.org/)** **75**  
[19] G. S. Atsalakis, I. G. Atsalaki, F. Pasiouras, and C.  
Zopounidis, “Bitcoin price forecasting with neuro-fuzzy  
techniques”,Jul. 2019.  
[20] Pritam Ahire, “LSTM BASED STOCK PRICE  
PREDICTION”, IARJSET, ISSN ONLINE - 2393-8021, 2394  
158,vol 8 issue 5,2021  
[21] R. Nikita, S. J. Subhashini, Y. B. S, V. K. Vavle, and D. A,  
“A Review on Digital Coin Investing Predictor,” International  
Conference for Advancement in Technology (ICONAT), Jan.  
[22] Pritam Ahire, “Promotion Prediction Using Machine

---

<!-- CHUNK 9 | Section: **Bitcoin Price Prediction Using LSTM** | Tokens: 80 -->
“A Review on Digital Coin Investing Predictor,” International  
Conference for Advancement in Technology (ICONAT), Jan.  
[22] Pritam Ahire, “Promotion Prediction Using Machine  
**IJCRTAF02015** **[International Journal of Creative Research Thoughts (IJCRT) www.ijcrt.org](http://www.ijcrt.org/)** **76**
