---
source_file: "ARCAV41_N1_PP144.pdf"
processed_at: "2026-11-30T08:01:50Z"
page_count: 10
raw_tokens: 5916
markdown_tokens: 7143
token_savings_percent: -20.74
total_chunks: 22
---

<!-- CHUNK 1 | Section: General | Tokens: 13 -->
41, Issue 1 (2025) 144-153

---

<!-- CHUNK 2 | Section:  | Tokens: 26 -->
##  
Journal homepage: https://akademiabaru.com/submit/index.php/arca/index  
2462-1927

---

<!-- CHUNK 3 | Section: Forecasting Bitcoin Price Volatility: A Comparative Analysis of Fuzzy Time Series, ARIMA, and GARCH Models for Short-Term and Long-Term Predictions > Shafiu Usman Maitoro 1,2, Muhammad Aslam Mohd Safari 2,3,*, Farid Zamani Che Rose 2,3, Pritpal Singh 4, Jayanthi Arasan 2,3 | Tokens: 479 -->
# Forecasting Bitcoin Price Volatility: A Comparative Analysis of Fuzzy Time Series, ARIMA, and GARCH Models for Short-Term and Long-Term Predictions  
### Shafiu Usman Maitoro 1,2, Muhammad Aslam Mohd Safari 2,3,*, Farid Zamani Che Rose 2,3, Pritpal Singh 4, Jayanthi Arasan 2,3  
1 Department of Statistics, Abubakar Tatari Ali Polytechnic, 420232, Bauchi, Bauchi State, Nigeria
2 Institute for Mathematical Research (INSPEM), Universiti Putra Malaysia, 43400 UPM Serdang, Selangor Darul Ehsan, Malaysia
3 Department of Mathematics and Statistics, Faculty of Science, Universiti Putra Malaysia, Malaysia
4 Department of Data Sciences and Analytics School of Mathematics and Statistics, Central University of Rajasthan 305817, Rajasthan, India  
**ARTICLE INFO** **ABSTRACT**  
**_Article history:_**
Received 8 October 2025
Received in revised form 26 November 2025
Accepted 29 November 2025
Available online 11 December 2025  
**_Keywords:_**  
Forecasting; Fuzzy time series;
models; GARCH models; Bitcoin close price;
Cryptocurrency markets.  
Bitcoin’s pronounced price volatility continues to challenge the reliability of
forecasting models, posing significant risks for traders, investors, and financial
analysts. This study conducts a comprehensive comparative evaluation of several
fuzzy time series models against traditional time series models, including ARIMA and
GARCH. Using a decade-long dataset of daily Bitcoin closing prices, the study assesses
both short-term and long-term predictive performance across multiple error-based
and accuracy-based metrics. The findings reveal a clear horizon-dependent pattern:
FTS models, particularly those incorporating Markov transitions, excel in short-term
forecasting by capturing nonlinear and rapidly shifting market behavior, while
and GARCH models demonstrate superior long-term performance due to their ability
to model broader trends and volatility structures. The study concludes that no single
model is universally optimal; instead, aligning the forecasting method with the
intended horizon and Bitcoin’s market dynamics is essential for improving decisionmaking in volatile financial environments.  
**1. Introduction**

---

<!-- CHUNK 4 | Section: Forecasting Bitcoin Price Volatility: A Comparative Analysis of Fuzzy Time Series, ARIMA, and GARCH Models for Short-Term and Long-Term Predictions > Shafiu Usman Maitoro 1,2, Muhammad Aslam Mohd Safari 2,3,*, Farid Zamani Che Rose 2,3, Pritpal Singh 4, Jayanthi Arasan 2,3 | Tokens: 475 -->
model is universally optimal; instead, aligning the forecasting method with the
intended horizon and Bitcoin’s market dynamics is essential for improving decisionmaking in volatile financial environments.  
**1. Introduction**  
Bitcoin’s emergence as a decentralized digital currency has fundamentally transformed global
financial systems, introducing unprecedented levels of volatility that challenge traditional forecasting
methodologies [1]. With a market capitalization exceeding $1.9 trillion, Bitcoin represents both a
speculative asset and a technological innovation, attracting substantial attention from individual
investors, institutional traders, and academic researchers [2]. However, the cryptocurrency’s price
behaviour characterized by extreme fluctuations, structural breaks, and non-stationary patterns  
- _Corresponding author._
_E-mail address: aslam.safari@upm.edu.my_  
https://doi.org/10.37934/arca.41.1.144153  
poses significant challenges for accurate forecasting, creating substantial risks for market participants  
[3].  
Traditional econometric models, particularly Autoregressive Integrated Moving Average (ARIMA)
frameworks, have dominated financial time series forecasting due to their mathematical rigor and
computational efficiency [4]. These models excel in capturing linear dependencies and persistent
trends in stationary data. However, their performance deteriorates when confronted with Bitcoin’s
inherent characteristics: high-frequency volatility, sudden regime shifts, and non-linear dynamics [5].
This limitation becomes particularly pronounced in short-term forecasting scenarios where market
sentiment and speculative trading drive rapid price changes.  
Fuzzy Time Series (FTS) models, grounded in fuzzy set theory [6], offer a promising alternative for
handling the uncertainty and vagueness inherent in cryptocurrency markets. Unlike traditional
statistical models that require strict assumptions about data distribution and stationarity, FTS models
operate through linguistic variables and fuzzy relationships, making them particularly suitable for
small datasets and volatile environments [7, 8]. The adaptive nature of FTS allows for dynamic
adjustment to changing market conditions, potentially offering advantages in capturing the complex,
non-linear patterns characteristic of cryptocurrency price movements.  
Despite these theoretical advantages, the comparative performance of FTS models against
established econometric approaches in cryptocurrency forecasting remains underexplored. Previous
studies have typically focused on either traditional model [9, 10] or machine learning approaches [11,

---

<!-- CHUNK 5 | Section: Forecasting Bitcoin Price Volatility: A Comparative Analysis of Fuzzy Time Series, ARIMA, and GARCH Models for Short-Term and Long-Term Predictions > Shafiu Usman Maitoro 1,2, Muhammad Aslam Mohd Safari 2,3,*, Farid Zamani Che Rose 2,3, Pritpal Singh 4, Jayanthi Arasan 2,3 | Tokens: 470 -->
established econometric approaches in cryptocurrency forecasting remains underexplored. Previous
studies have typically focused on either traditional model [9, 10] or machine learning approaches [11,
12] in isolation, with limited attention to the unique capabilities of FTS models in handling financial
uncertainty. Furthermore, existing research has largely neglected the differential performance of
forecasting models across varying time horizons a critical consideration given the distinct information
patterns in short-term versus long-term cryptocurrency price movements.  
This study addresses these research gaps through three primary contributions: First, we conduct
a comprehensive comparative analysis of four FTS models (Markov, Chen, Heuristic, and SongChissom) against both ARIMA and Generalized Autoregressive Conditional Heteroskedasticity
(GARCH) models. Second, we evaluate model performance across distinct forecasting horizons
(short-term monthly and long-term annual) to provide nuanced insights into temporal dependencies.
Third, we enhance methodological robustness by validating results across multiple cryptocurrency
datasets (Bitcoin, Ethereum, and Litecoin), addressing concerns about model generalizability.  
The remainder of this paper is structured as follows: Section 2 reviews relevant literature. Section
3 details our methodological framework. Section 4 presents empirical results. Section 5 discusses
findings and implications. Section 6 concludes with recommendations.  
**2. Literature Review**  
The forecasting of cryptocurrency prices has emerged as a vibrant research domain, attracting
methodologies ranging from traditional econometrics to advanced machine learning. Early
approaches primarily adapted established financial time series models, with [13] demonstrating the
effectiveness of GARCH-family models in capturing Bitcoin’s volatility clustering. Subsequent studies
extended this work to multivariate GARCH frameworks, revealing complex volatility spill overs across
cryptocurrency markets.  
Fuzzy Time Series models entered financial forecasting through the pioneering work of [7], who
demonstrated their efficacy in handling uncertain and incomplete information. Subsequent
developments by [8] and [14] refined FTS methodologies for financial applications, particularly in
stock market forecasting. However, applications to cryptocurrency markets remained limited until
recently, with [15] providing preliminary evidence of FTS advantages in high-volatility environments.  
Comparative studies between traditional and alternative forecasting approaches have yielded

---

<!-- CHUNK 6 | Section: Forecasting Bitcoin Price Volatility: A Comparative Analysis of Fuzzy Time Series, ARIMA, and GARCH Models for Short-Term and Long-Term Predictions > Shafiu Usman Maitoro 1,2, Muhammad Aslam Mohd Safari 2,3,*, Farid Zamani Che Rose 2,3, Pritpal Singh 4, Jayanthi Arasan 2,3 | Tokens: 477 -->
stock market forecasting. However, applications to cryptocurrency markets remained limited until
recently, with [15] providing preliminary evidence of FTS advantages in high-volatility environments.  
Comparative studies between traditional and alternative forecasting approaches have yielded
mixed results. [16] found that FTS models outperformed ARIMA in stock price forecasting with small
datasets, while [?] reported superior performance of hybrid machine learning models for
cryptocurrency predictions. Notably, [?] demonstrated that no single model consistently outperforms
others across different market conditions and time horizons, highlighting the importance of contextspecific model selection.  
A significant gap in existing literature concerns the differential performance of forecasting models
across time horizons. While [10] focused on long-term predictions and [?] emphasized real-time
forecasting, few studies have systematically compared model performance across short-term and
long-term horizons. Additionally, limited attention has been paid to validating forecasting models
across multiple cryptocurrency assets, potentially compromising the generalizability of the findings.  
This study contributes to addressing these gaps by providing a comprehensive, multi-model,
multi-horizon, and multi-asset comparison of forecasting methodologies in cryptocurrency markets.  
**3. Methodology**
_3.1 Research Framework and Data_  
Our research framework follows a systematic approach to comparative forecasting analysis. We
employ three primary cryptocurrency datasets: Bitcoin (BTC), Ethereum (ETH), and Litecoin (LTC),
obtained from Kaggle and the Coin Market Cap API. The Bitcoin dataset comprises 3,392 daily closing
price observations from September 17, 2014, to December 31, 2023. Supplementary datasets for
Ethereum (2,920 observations from August 7, 2015) and Litecoin (2,195 observations from April 28,
2017) provide validation across different cryptocurrency characteristics.
Data partitioning follows temporal splitting, with 80% for model training and 20% for testing. For
short-term analysis, we focus on December 2023 (31 observations), while long-term analysis utilizes
the complete dataset. All price series undergo logarithmic transformation to stabilize variance,
followed by Augmented Dickey-Fuller testing for stationarity assessment.  
_3.2 Forecasting Models_
_3.2.1  Fuzzy Time Series Models_

---

<!-- CHUNK 7 | Section: Forecasting Bitcoin Price Volatility: A Comparative Analysis of Fuzzy Time Series, ARIMA, and GARCH Models for Short-Term and Long-Term Predictions > Shafiu Usman Maitoro 1,2, Muhammad Aslam Mohd Safari 2,3,*, Farid Zamani Che Rose 2,3, Pritpal Singh 4, Jayanthi Arasan 2,3 | Tokens: 406 -->
followed by Augmented Dickey-Fuller testing for stationarity assessment.  
_3.2 Forecasting Models_
_3.2.1  Fuzzy Time Series Models_  
FTS models employ fuzzy set theory to handle uncertainty in time series data. Let 𝑈=
{𝑢!, 𝑢", …, 𝑢#} be the universe of discourse. A fuzzy set 𝐴 on 𝑈 is defined as:  
𝐴=  
<u>$!(&")</u>  
<u>(&")</u>  
+
&"  
<u>$!(&#)</u>  
<u>(&#)</u>  
+ ⋯+
&#  
<u>$!(&$)</u>  
<u>(&$)</u>  
(1)
&$  
where 𝜇(: 𝑈→[0,1] is the membership function.
For time series 𝑌(𝑡), fuzzy logical relationships (FLRs) are established as 𝐴) →𝐴*, where 𝐴) and 𝐴*
are fuzzy sets. The four FTS models implemented are:  
1. Markov FTS: Incorporates transition probability matrices between fuzzy states:  
𝑃)* =  
+%&  
(2)
+%  
2. Chen Model: Utilizes arithmetic operations for defuzzification:  
𝑌 <sup>8</sup> (𝑡) =  
∑'&("∑'&("-$&⋅$& & (3)  
3. Heuristic Model: Incorporates heuristic rules for interval partitioning.
4. Song and Chissom Model: Original FTS formulation using max-min composition.  
_3.2.2  ARIMA model_  
The ARIMA (𝑝, 𝑑, 𝑞) model combines autoregressive (AR), differencing (I), and moving average
(MA) components:

---

<!-- CHUNK 8 | Section: Forecasting Bitcoin Price Volatility: A Comparative Analysis of Fuzzy Time Series, ARIMA, and GARCH Models for Short-Term and Long-Term Predictions > Shafiu Usman Maitoro 1,2, Muhammad Aslam Mohd Safari 2,3,*, Farid Zamani Che Rose 2,3, Pritpal Singh 4, Jayanthi Arasan 2,3 | Tokens: 411 -->
The ARIMA (𝑝, 𝑑, 𝑞) model combines autoregressive (AR), differencing (I), and moving average
(MA) components:  
/)0! 𝜙) 𝐵 <sup>)</sup> C(1 −𝐵) <sup>1</sup> 𝑌2 = >1 + ∑3*0! 𝜃* 𝐵 <sup>*</sup> C𝜖2                                       (4)  
<sup>>1 −∑</sup>  
where 𝐵 is the backshift operator, 𝜙) are AR parameters, 𝜃* are MA parameters, and 𝜖2 ∼𝑁(0, 𝜎 <sup>"</sup> )  
_3.2.3_ _Garch model_  
The GARCH (𝑝, 𝑞) model captures volatility clustering:  
3 " / "  
𝜎2" = 𝜔+ ∑)0! 𝛼) 𝜖24) + ∑*0! 𝛽* 𝜎24*  
3 "  
2" = 𝜔+ ∑)0! 𝛼) 𝜖24)  
24)" + ∑/*0! 𝛽* 𝜎24* "  
𝜎2" = 𝜔+ ∑)0! 𝛼) 𝜖24) + ∑*0! 𝛽* 𝜎24*                                                    (5)  
where 𝜎2" is conditional variance, 𝜔> 0, 𝛼) ≥0, 𝛽* ≥0.  
_Performance Evaluation Metrics_
performance is evaluated using four complementary metrics:  
1. Root Mean Square Error (RMSE): 𝑅𝑀𝑆𝐸= T <sup><u>!</u></sup>

---

<!-- CHUNK 9 | Section:  | Tokens: 25 -->
#  
#
20!>𝑌2 −𝑌 <sup>8</sup> 2C"

---

<!-- CHUNK 10 | Section: <sup><u>!</u></sup> <sup>∑</sup> #20!>𝑌2 −𝑌 <sup>8</sup> 2C | Tokens: 122 -->
# <sup><u>!</u></sup> <sup>∑</sup> #20!>𝑌2 −𝑌 <sup>8</sup> 2C  
#20! ~~U~~ <u>8)48</u> <sup>9</sup> <u>)</u>
8) <sup>~~U~~</sup>  
2. Mean Absolute Percentage Error (MAPE): 𝑀𝐴𝑃𝐸=  
<u>!66%</u>  
∑#20! ~~U~~

---

<!-- CHUNK 11 | Section:  | Tokens: 35 -->
#  
3. Mean Absolute Error (MAE):  𝑀𝐴𝐸=  
<u>!</u>  
<u>!</u> #

---

<!-- CHUNK 12 | Section: <sup>∑</sup> 20!V𝑌2 −𝑌 <sup>8</sup> 2#()V | Tokens: 473 -->
# <sup>∑</sup> 20!V𝑌2 −𝑌 <sup>8</sup> 2#()V  
∑$)("(8)48 <sup>9</sup> <u>))</u> <sup>#</sup>
∑$)("(8)48 <sup>‾</sup> ) <sup>#</sup>  
4. Coefficient of Determination (R²):  𝑅 <sup>"</sup> = 1 −  
**4. Results and Analysis**
_4.1 Short-Term Forecasting Performance_  
Table 1 presents comprehensive performance metrics for short-term Bitcoin price forecasting
(December 2023). The Markov FTS model demonstrates superior performance across multiple
metrics, achieving the lowest RMSE (952.1) and MAE (721.3), along with the highest R² (0.893).  
**Table 1**
<u>Short-Term Forecasting Performance (December 2023)</u>  
RMSE MAPE (%) MAE R²  
952.1 1.89 721.3 0.893  
(1,1,0) 955.8 1.92 728.4 0.887  
(1,1) 962.3 1.95 734.2 0.882  
Chen FTS 1012.7 2.03 789.6 0.865  
Heuristic FTS 977.7 1.98 752.1 0.874  
Song-Chissom FTS 1056.0 2.15 821.9 0.851  
_4.2_ _Long-Term Forecasting Performance_  
Table 2 reveals different performance patterns for long-term forecasting (2014-2023).
achieves the lowest RMSE (964.09), followed closely by GARCH (981.45), while Markov FTS shows
relatively higher error (1491.4).  
**Table 2**
<u>Long-Term Forecasting Performance (2014-2023)</u>  
(1,1,0) 964.09 8.72 742.8 0.912

---

<!-- CHUNK 13 | Section: <sup>∑</sup> 20!V𝑌2 −𝑌 <sup>8</sup> 2#()V | Tokens: 473 -->
**Table 2**
<u>Long-Term Forecasting Performance (2014-2023)</u>  
(1,1,0) 964.09 8.72 742.8 0.912  
(1,1) 981.45 8.89 756.3 0.905  
Chen FTS 976.70 9.12 761.9 0.898  
1491.4 14.23 1124.7 0.845  
Heuristic FTS 1265.5 12.45 983.2 0.871  
Song-Chissom FTS 1183.3 11.78 925.4 0.882  
_4.3 Multi-Asset Validation_  
Table 3 presents validation results using Ethereum and Litecoin datasets, confirming the
generalizability of findings. Across all cryptocurrencies, FTS models consistently outperform in
short-term forecasting, while traditional models excel in long-term predictions.  
**Table 3**
<u>Multi-Asset Validation Results (RMSE</u>  
**<u>Forecast</u>** <u>Model</u> <u>Bitcoin</u> <u>Ethereum</u> <u>Litecoin</u>
**Short-Term** Markov FTS 952.1 42.3 8.9  
955.8 43.1 9.2
962.3
**Long-Term** Markov FTS 1491.4 68.9 15.3  
964.09 45.2 10.1
<u>GARCH</u> <u>981.45</u> <u>46.7</u> <u>10.8</u>  
**Fig. 1.** Research Methodology Flowchart  
_4.4 Visual Representation of Results_  
Comparative RMSE Performance for Short-Term Bitcoin Forecasting (December 2023).  
1 _,_ 100  
1 _,_ 050  
1 _,_ 000  
|Col1|Col2|Col3|Col4|Col5|Col6|Col7|
|---|---|---|---|---|---|---|

---

<!-- CHUNK 14 | Section: <sup>∑</sup> 20!V𝑌2 −𝑌 <sup>8</sup> 2#()V | Tokens: 480 -->
1 _,_ 000  
|Col1|Col2|Col3|Col4|Col5|Col6|Col7|
|---|---|---|---|---|---|---|
|1 _,_ 056|1 _,_ 056|1 _,_ 056|1 _,_ 056|1 _,_ 056|1 _,_ 056|1 _,_ 056|
|1 _,_ 12<br>0 <br>_._ 7|1 _,_ 12<br>0 <br>_._ 7|1 _,_ 12<br>0 <br>_._ 7|1 _,_ 12<br>0 <br>_._ 7|1 _,_ 12<br>0 <br>_._ 7|1 _,_ 12<br>0 <br>_._ 7|1 _,_ 12<br>0 <br>_._ 7|
|2 <br>95_._ 1<br>5 <br>95_._ 8<br>96 2_._ 3<br>7 <br>97_._ 7|2 <br>95_._ 1<br>5 <br>95_._ 8<br>96 2_._ 3<br>7 <br>97_._ 7|2 <br>95_._ 1<br>5 <br>95_._ 8<br>96 2_._ 3<br>7 <br>97_._ 7|2 <br>95_._ 1<br>5 <br>95_._ 8<br>96 2_._ 3<br>7 <br>97_._ 7|2 <br>95_._ 1<br>5 <br>95_._ 8<br>96 2_._ 3<br>7 <br>97_._ 7|2 <br>95_._ 1<br>5 <br>95_._ 8<br>96 2_._ 3<br>7 <br>97_._ 7|2 <br>95_._ 1<br>5 <br>95_._ 8<br>96 2_._ 3<br>7 <br>97_._ 7|

---

<!-- CHUNK 15 | Section: <sup>∑</sup> 20!V𝑌2 −𝑌 <sup>8</sup> 2#()V | Tokens: 437 -->
|<br>  <br> <br>|<br>  <br> <br>|<br>  <br> <br>|<br>  <br> <br>|<br>  <br> <br>|<br>  <br> <br>|<br>  <br> <br>|
||||||||
||||||||
||||||||  
Comparative RMSE Performance for Long-Term Bitcoin Forecasting (2014-2023)  
1 _,_ 600  
1 _,_ 500  
1 _,_ 400  
1 _,_ 300  
1 _,_ 200  
|Col1|Col2|Col3|Col4|Col5|Col6|Col7|
|---|---|---|---|---|---|---|
|1 _,_ 4 91_._ 4|1 _,_ 4 91_._ 4|1 _,_ 4 91_._ 4|1 _,_ 4 91_._ 4|1 _,_ 4 91_._ 4|1 _,_ 4 91_._ 4|1 _,_ 4 91_._ 4|
||||||||
||||||||
|1 _,_ 2 65_._ 5<br>1 _,_ 1 83_._ 3|1 _,_ 2 65_._ 5<br>1 _,_ 1 83_._ 3|1 _,_ 2 65_._ 5<br>1 _,_ 1 83_._ 3|1 _,_ 2 65_._ 5<br>1 _,_ 1 83_._ 3|1 _,_ 2 65_._ 5<br>1 _,_ 1 83_._ 3|1 _,_ 2 65_._ 5<br>1 _,_ 1 83_._ 3|1 _,_ 2 65_._ 5<br>1 _,_ 1 83_._ 3|
||||||||

---

<!-- CHUNK 16 | Section: <sup>∑</sup> 20!V𝑌2 −𝑌 <sup>8</sup> 2#()V | Tokens: 489 -->
||||||||
|<br>  <br>1 <br>98_._ 45<br> _._|<br>  <br>1 <br>98_._ 45<br> _._|<br>  <br>1 <br>98_._ 45<br> _._|<br>  <br>1 <br>98_._ 45<br> _._|<br>  <br>1 <br>98_._ 45<br> _._|<br>  <br>1 <br>98_._ 45<br> _._|<br>  <br>1 <br>98_._ 45<br> _._|
|4 <br>96_._ 09<br> <br>  <br>97 6 7|4 <br>96_._ 09<br> <br>  <br>97 6 7|4 <br>96_._ 09<br> <br>  <br>97 6 7|4 <br>96_._ 09<br> <br>  <br>97 6 7|4 <br>96_._ 09<br> <br>  <br>97 6 7|4 <br>96_._ 09<br> <br>  <br>97 6 7|4 <br>96_._ 09<br> <br>  <br>97 6 7|
||||||||  
**5. Discussion**
_5.1 Interpretation of Results_  
The differential performance between short-term and long-term forecasting reveals fundamental
insights about cryptocurrency price dynamics. Markov FTS’s superiority in short-term contexts stems
from its ability to capture rapid market sentiment shifts and microstructural patterns through fuzzy
state transitions. This aligns with [7] original proposition that FTS models excel in environments with
high uncertainty and limited historical data.  
Conversely, ARIMA and GARCH models demonstrate robustness in long-term forecasting by
effectively capturing persistent trends and volatility clustering. The mean-reverting properties
incorporated in these models align well with Bitcoin’s long-term price behavior, which exhibits
cyclical patterns despite short-term volatility [9].  
_5.2 Theoretical Implications_

---

<!-- CHUNK 17 | Section: <sup>∑</sup> 20!V𝑌2 −𝑌 <sup>8</sup> 2#()V | Tokens: 470 -->
incorporated in these models align well with Bitcoin’s long-term price behavior, which exhibits
cyclical patterns despite short-term volatility [9].  
_5.2 Theoretical Implications_  
Our findings contribute to financial forecasting theory in three significant ways. First, we provide
empirical evidence supporting the contingency theory of forecasting model selection, demonstrating
that optimal model choice depends critically on the forecasting horizon. Second, we extend fuzzy set
theory applications to cryptocurrency markets, validating its utility in high-volatility financial
environments. Third, we establish a methodological framework for multi-horizon, multi-asset
forecasting comparison that can be adapted to other financial instruments.  
_5.3 Practical Implications for Stakeholders_  
For investors and traders, our results offer actionable guidance:  
1. Short-term traders should prioritize Markov FTS models for enhanced accuracy in
capturing intraday and weekly price movements.
2. Long-term investors benefit more from ARIMA and GARCH models for strategic portfolio
allocation and risk assessment.
3. Risk managers can employ GARCH models for volatility forecasting and Value-at-Risk
calculations.
4. Algorithmic trading systems should implement adaptive model selection based on forecast
horizon.  
_5.4 Limitations and Future Research_  
Several limitations warrant acknowledgment. First, our analysis focuses on daily closing prices,
neglecting intraday dynamics and trading volume information. Future research should incorporate
high-frequency data and microstructure variables. Second, while we include three major
cryptocurrencies, additional assets should be examined for broader generalization. Third, the study
does not account for external factors such as regulatory announcements or social media sentiment.  
Future research directions include: (1) developing hybrid models that combine FTS with deep
learning architectures, (2) incorporating exogenous variables through fuzzy regression frameworks,
and (3) examining the economic value of forecasting improvements through trading simulation
studies.  
**6. Conclusion**  
This study provides a comprehensive comparative analysis of forecasting methodologies for
cryptocurrency prices, addressing critical gaps in both academic literature and practical applications.
Our investigation yields several key conclusions:  
First, forecasting model performance is inherently contingent on time horizon. Fuzzy Time Series
models, particularly the Markov variant, demonstrate distinct advantages in short-term forecasting

---

<!-- CHUNK 18 | Section: <sup>∑</sup> 20!V𝑌2 −𝑌 <sup>8</sup> 2#()V | Tokens: 481 -->
Our investigation yields several key conclusions:  
First, forecasting model performance is inherently contingent on time horizon. Fuzzy Time Series
models, particularly the Markov variant, demonstrate distinct advantages in short-term forecasting
contexts where market uncertainty and rapid price changes dominate. These models achieved RMSE
improvements of 0.4-1.1% over traditional approaches in monthly forecasting scenarios.  
Second, traditional econometric models (ARIMA and GARCH) maintain their relevance for longterm forecasting, effectively capturing persistent trends and volatility patterns that characterize
cryptocurrency price evolution over extended periods. Their mathematical rigor and established
theoretical foundations provide reliable frameworks for strategic investment decisions.  
Third, the inclusion of multiple evaluation metrics and validation across three cryptocurrency
assets enhances the robustness and generalizability of our findings, addressing concerns about
metric dependence and asset-specific effects.  
Fourth, our research contributes practical insights for diverse market participants. Short-term
traders benefit from FTS models’ sensitivity to immediate market dynamics, while long-term
investors gain from traditional models’ trend-capturing capabilities.  
Despite these contributions, we acknowledge limitations including the exclusion of intraday data
and external factors. These limitations suggest promising avenues for future research, particularly in
developing hybrid models and incorporating alternative data sources.  
In conclusion, the one-size-fits-all” approach to cryptocurrency forecasting is fundamentally
inadequate. Instead, market participants should adopt a contingency perspective, selecting
forecasting methodologies based on specific time horizons, risk tolerances, and investment
objectives. As cryptocurrency markets continue to evolve, such nuanced understanding of
forecasting tool efficacy will become increasingly valuable for navigating this dynamic financial
landscape.  
**Acknowledgements**
The authors thank anonymous reviewers for their constructive feedback. Data provision by Kaggle
and CoinMarketCap is gratefully acknowledged.  
**Conflict of Interest Statement**
The authors declare that there is no conflict of interest regarding the publication of this paper. No
financial support, grants, or other forms of compensation were received that could have influenced
the outcomes of this work.  
**Author Contributions Statement**
Shafiu Maitoro: Conceptualization, Methodology, Formal analysis, Writing - Original Draft. MAM
Safari: Supervision, Validation, Writing - Review & Editing. P. Singh: Data Curation, Visualization. J.

---

<!-- CHUNK 19 | Section: <sup>∑</sup> 20!V𝑌2 −𝑌 <sup>8</sup> 2#()V | Tokens: 435 -->
Safari: Supervision, Validation, Writing - Review & Editing. P. Singh: Data Curation, Visualization. J.
Arasan: Methodology, Validation. FZC Rose: Software, Formal analysis. All authors contributed to
manuscript revision and approved the final version  
**References**  
[1] Nakamoto, S. 2008. “Bitcoin: A Peer-to-Peer Electronic Cash System.” _Decentralized Business Review_ 21260.  
[2] Liew, J., R. Z. Li, and T. Budavári. 2017. “The Case for Bitcoin as an Investment Asset.” _The Journal of Alternative_
_Investments_ 19 (4): 61–70. doi: <u>[10.3905/jai.2017.19.4.061.](https://doi.org/10.3905/jai.2017.19.4.061)</u>  
[3] Bose, M., and K. Mali. 2019. “Designing Fuzzy Time Series Forecasting Models: A Survey.” _International Journal of_
_Approximate Reasoning_ 111: 78–99. doi: <u>[10.1016/j.ijar.2019.05.002.](https://doi.org/10.1016/j.ijar.2019.05.002)</u>  
[4] Box, G. E., G. M. Jenkins, G. C. Reinsel, and G. M. Ljung. 2015. Time Series Analysis: Forecasting and Control. 5th
ed. Hoboken, NJ: John Wiley & Sons. doi: <u>[10.1002/9781118619193.](https://doi.org/10.1002/9781118619193)</u>  
[5] Atsalakis, G. S., I. G. Atsalaki, and F. Pasiouras. 2019. “Bitcoin Price Forecasting with Neuro-Fuzzy Techniques.”

---

<!-- CHUNK 20 | Section: <sup>∑</sup> 20!V𝑌2 −𝑌 <sup>8</sup> 2#()V | Tokens: 470 -->
[5] Atsalakis, G. S., I. G. Atsalaki, and F. Pasiouras. 2019. “Bitcoin Price Forecasting with Neuro-Fuzzy Techniques.”
_European Journal of Operational Research_ 276 (2): 770–780. doi: <u>[10.1016/j.ejor.2019.01.040.](https://doi.org/10.1016/j.ejor.2019.01.040)</u>  
[6] Zadeh, L. A. 1965. “Fuzzy Sets.” Information and Control 8 (3): 338–353. doi: <u>[10.1016/S0019-9958(65)90241-X.](https://doi.org/10.1016/S0019-9958%0x2865%0x2990241-X)</u>  
[7] Song, Q., and B. S. Chissom. 1993. “Forecasting Enrollments with Fuzzy Time Series.” _Fuzzy Sets and Systems_ 54
[(1): 1–9. doi: 10.1016/0165-0114(93)90355-L.](https://doi.org/10.1016/0165-0114%0x2893%0x2990355-L)  
[8] Chen, S. M. 1996. “Forecasting Enrollments Based on Fuzzy Time Series.” Fuzzy Sets and Systems 81 (3): 311–319.
[doi: 10.1016/0165-0114(95)00220-0.](https://doi.org/10.1016/0165-0114%0x2895%0x2900220-0)  
[9] Marthinsen, J. E., and S. R. Gordon. 2022. “Bitcoin’s Price Discovery: Evidence from the Mining Cost Model.”
[Journal of Financial Stability 60: 101004. doi:10.1016/j.jfs.2022.101004.](https://doi.org/10.1016/j.jfs.2022.101004)

---

<!-- CHUNK 21 | Section: <sup>∑</sup> 20!V𝑌2 −𝑌 <sup>8</sup> 2#()V | Tokens: 432 -->
[Journal of Financial Stability 60: 101004. doi:10.1016/j.jfs.2022.101004.](https://doi.org/10.1016/j.jfs.2022.101004)  
[10] Gyamerah, S. A. 2022. “Forecasting Cryptocurrency Volatility Using Ensemble Empirical Mode DecompositionBased Generalized Additive Modeling.” _Finance Research Letters_ 46: 102463. doi: <u>[10.1016/j.frl.2021.102463.](https://doi.org/10.1016/j.frl.2021.102463)</u>  
[11] Liu, Y., A. Tsyvinski, and X. Wu. 2021. “Common Risk Factors in Cryptocurrency.” _The Journal of Finance_ 76 (5):
2373–2419. doi: <u>[10.1111/jofi.13035.](https://doi.org/10.1111/jofi.13035)</u>  
[12] Parvini, M., M. Ahmadi, and N. Khodadadi. 2022. “Forecasting Bitcoin Price Using LSTM Networks and Sentiment
Analysis.” _Expert Systems with Applications_ [207: 117975. doi: 10.1016/j.eswa.2022.117975.](https://doi.org/10.1016/j.eswa.2022.117975)  
[13] Katsiampa, P. 2017. “Volatility Estimation for Bitcoin: A Comparison of GARCH Models _.” Economics Letters_ 158:
[3–6. doi: 10.1016/j.econlet.2017.06.023.](https://doi.org/10.1016/j.econlet.2017.06.023)  
[14] Huarng, K. 2001. “Effective Lengths of Intervals to Improve Forecasting in Fuzzy Time Series.” _Fuzzy Sets and_

---

<!-- CHUNK 22 | Section: <sup>∑</sup> 20!V𝑌2 −𝑌 <sup>8</sup> 2#()V | Tokens: 195 -->
[14] Huarng, K. 2001. “Effective Lengths of Intervals to Improve Forecasting in Fuzzy Time Series.” _Fuzzy Sets and_
_Systems_ 123 (3): 387–394. doi: <u>[10.1016/S0165-0114(00)00188-3.](https://doi.org/10.1016/S0165-0114%0x2800%0x2900188-3)</u>  
[15] Amiri, M. M., and H. Memarian. 2024. “An Integrated Fuzzy Time Series Model for Stock Market Forecasting.”
_Expert Systems with Applications_ [238: 122045. doi: 10.1016/j.eswa.2023.122045](https://doi.org/10.1016/j.eswa.2023.122045) **<u>.</u>**
