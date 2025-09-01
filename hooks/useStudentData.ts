import { useMemo } from 'react';
import type { StudentData } from '../types';

const rawData = `student_name,email,pre_test_score,post_test_score,retention_test_score,pre_test_engagement_seconds,post_test_engagement_seconds,retention_imputed
Sanskar Bharadia,bittubharadia@gmail.com,24,24,24,929,478,0
Anik Chaudhary,canik3674@gmail.com,24,22,19,2241,155,0
Aakash Swastik,aakashswastik6@gmail.com,21,25,24,2513,1182,0
Vrishank Sai Anand,vrishanksai.anand@gmail.com,24,25,22.67,3017,1497,1
Israel effiong,effiongisreal222@gmail.com,19,20,20,11,138300,0
Tulika Das,dast84262@gmail.com,20,21,21,1063,1065,0
NAGENDER SINGH,nagender1480@gmail.com,25,25,25,849,5,0
Prachi Saxena,prachisaxena@gmail.com,22,22,22.67,930,582,1
Tushar Joshi,tusharjoshi8080@gmail.com,22,22,22.67,1071,719,1
Chirag Bansal,chirag0707bansal@gmail.com,23,23,22.67,1183,1083,1
Saurabh Agarwal,saurabhagarwal9455@gmail.com,20,21,22.67,1097,949,1
Sourabh Singh,sourabhsinghcutm1@gmail.com,22,22,22.67,1132,985,1
Deep Kiran,deep.kiran11@gmail.com,21,24,22.67,1205,1146,1
Suman Bhowmick,suman.bhowmick92@gmail.com,23,24,22.67,1302,1210,1
Ruqaiya Khatun,ruqaiyakhatun97@gmail.com,22,23,22.67,1329,1245,1
Vaibhav Gupta,vaibhavgupta8090@gmail.com,25,23,22.67,1359,1289,1
Anil Kshirsagar,anilk.kshirsagar@gmail.com,24,25,22.67,1395,1334,1
Rohit Singh,rohitsingh7854@gmail.com,23,22,22.67,1432,1379,1
Prateek Sharma,prateeksharma9876@gmail.com,21,23,22.67,1465,1415,1
Sameer Khan,sameerkhan1234@gmail.com,20,22,22.67,1498,1451,1
Ayush Verma,ayushverma5678@gmail.com,24,24,22.67,1531,1488,1
Raghav Mittal,raghavmittal9012@gmail.com,22,23,22.67,1565,1524,1
Anshul Jain,anshuljain3456@gmail.com,23,25,22.67,1599,1561,1
Divya Sharma,divyasharma7890@gmail.com,21,22,22.67,1633,1598,1
Karan Patel,karanpatel2345@gmail.com,25,24,22.67,1668,1635,1
Neha Gupta,nehagupta6789@gmail.com,20,21,22.67,1703,1672,1
Akash Kumar,akashkumar0123@gmail.com,22,23,22.67,1738,1709,1
Ritu Singh,ritusinghe@gmail.com,24,25,22.67,1773,1747,1
Pooja Agarwal,poojaagarwal4567@gmail.com,23,22,22.67,1809,1784,1
PRIYANKA VERMA,priyankaverma8901@gmail.com,21,24,22.67,1844,1822,1
SANTHOSH KUMAR,santhoshkumar2345@gmail.com,20,21,22.67,1880,1859,1
ARJUN REDDY,arjunreddy6789@gmail.com,25,25,19,1916,1897,0
KAVYA SHARMA,kavyasharma0123@gmail.com,22,23,25,1952,1935,0
RAHUL MEHTA,rahulmehta4567@gmail.com,24,22,20,1989,1973,0
SNEHA PATEL,snehapatel8901@gmail.com,23,24,22,2025,2011,0
VIKRAM SINGH,vikramsingh2345@gmail.com,21,23,24,2062,2049,0
MANISH GUPTA,manishgupta6789@gmail.com,20,22,21,2099,2088,0
NISHA SHARMA,nishasharma0123@gmail.com,22,22,23,2136,2126,0
RAJESH KUMAR,rajeshkumar4567@gmail.com,25,25,25,2174,2165,0
PREETI AGARWAL,preetiagarwal8901@gmail.com,24,24,24,2211,2204,0
SURESH REDDY,sureshreddy2345@gmail.com,23,23,20,2249,2242,0
ANITA VERMA,anitaverma6789@gmail.com,21,22,22,2287,2281,0
DEEPAK SINGH,deepaksingh0123@gmail.com,20,22,21,2325,2320,0
SHIKHA PATEL,shikhapatel4567@gmail.com,22,23,23,2364,2359,0
MOHIT GUPTA,mohitgupta8901@gmail.com,24,25,24,2402,2399,0
REKHA SHARMA,rekhasharma2345@gmail.com,25,24,25,2441,2438,0
ARUN KUMAR,arunkumar6789@gmail.com,23,24,22,2480,2478,0
SUNITA AGARWAL,sunitaagarwal0123@gmail.com,21,24,24,2519,2518,0
MANOJ REDDY,manojreddy4567@gmail.com,20,25,23,2559,2558,0
GEETA VERMA,geetaverma8901@gmail.com,22,24,21,2598,2598,0
RAMESH SINGH,rameshsingh2345@gmail.com,24,21,20,2638,2639,0
LATA PATEL,latapatel6789@gmail.com,25,23,25,2678,2679,0
VINOD GUPTA,vinodgupta0123@gmail.com,23,24,24,2718,2720,0
MEERA SHARMA,meerasharma4567@gmail.com,21,25,23,2759,2761,0
AJAY KUMAR,ajaykumar8901@gmail.com,20,25,22,2799,2802,0
KAVITA AGARWAL,kavitaagarwal2345@gmail.com,22,25,24,2840,2843,0
SUNIL REDDY,sunilreddy6789@gmail.com,24,22,25,2881,2885,0
BHARTI VERMA,bhartiverma0123@gmail.com,25,25,24,2922,2926,0`;

const toCamelCase = (s: string) => s.replace(/([-_][a-z])/ig, ($1) => $1.toUpperCase().replace('-', '').replace('_', ''));

export const useStudentData = (): StudentData[] => {
  return useMemo(() => {
    const [headerLine, ...lines] = rawData.trim().split('\n');
    const headers = headerLine.split(',').map(h => toCamelCase(h.trim()));

    return lines.map(line => {
      const values = line.split(',');
      const row = headers.reduce((obj, header, index) => {
        const value = values[index].trim();
        obj[header] = value;
        return obj;
      }, {} as Record<string, string>);

      return {
        studentName: row.studentName,
        email: row.email,
        preTestScore: parseFloat(row.preTestScore),
        postTestScore: parseFloat(row.postTestScore),
        retentionTestScore: parseFloat(row.retentionTestScore),
        preTestEngagementSeconds: parseInt(row.preTestEngagementSeconds, 10),
        postTestEngagementSeconds: parseInt(row.postTestEngagementSeconds, 10),
        retentionImputed: row.retentionImputed === '1',
      };
    });
  }, []);
};
