var axios = require('axios');
const { JSDOM } = require('jsdom');
var qs = require('qs');

async function getRequestToken() {
    var config = {
        method: 'get',
        url: 'https://apps.pertamina.com/BOCPP-v2.0',
        headers: {
            'Host': 'apps.pertamina.com'
        }
    };
    let response = await axios(config).catch(function (error) {
        console.log("failed get token");
        return error
    });
    let dom = new JSDOM(response.data)
    let tokenbody = dom.window.document.querySelectorAll('[name=__RequestVerificationToken]').item(0).value;
    let cookieheader = response.headers['set-cookie'][0]
    let tokenheader = cookieheader.split("; ")[0]
    return { tokenbody, tokenheader };
}
async function getASPsession(tokenbody, tokenheader) {

    var data = qs.stringify({
        'ApplicationName': '',
        'CompanyCode': '1010',
        'DomainName': 'pertamina',
        'GMTClient': '7',
        'Password': 'passwordbaru2021-5',
        'Username': 'aji.hidayat',
        '__RequestVerificationToken': tokenbody,
        'selectCC': '1010,pertamina'
    });
    var config = {
        method: 'post',
        url: 'https://apps.pertamina.com/BOCPP-v2.0/Login/Index',
        headers: {
            'sec-ch-ua': '" Not;A Brand";v="99", "Microsoft Edge";v="97", "Chromium";v="97"',
            'Accept': 'application/json, text/javascript, */*; q=0.01',
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            'X-Requested-With': 'XMLHttpRequest',
            'sec-ch-ua-mobile': '?0',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/97.0.4692.71 Safari/537.36 Edg/97.0.1072.55',
            'sec-ch-ua-platform': '"Windows"',
            'Sec-Fetch-Site': 'same-origin',
            'Sec-Fetch-Mode': 'cors',
            'Sec-Fetch-Dest': 'empty',
            'cookie': tokenheader
        },
        data: data
    };

    let response = await axios(config).catch(function (error) {
        console.log("failed login to server");
        return error;
    });
    let asptoken = response.headers['set-cookie'][0].split("; ")[0]
    return asptoken;
}
async function main() {
    let data = await getRequestToken();
    let tokenbody = data.tokenbody
    let tokenheader = data.tokenheader
    let aspsession = await getASPsession(tokenbody, tokenheader)
    console.log(aspsession)
    setTimeout(() => { }, 800000)
}
main()

