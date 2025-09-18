import React, { useState, useEffect,useRef } from 'react';
import { Pie } from '@ant-design/plots';
import { Card } from 'antd';
import EmptyImage from "./noData.svg";

const App = () => {
    const [data, setData] = useState([]);
    const [chartConfig, setChartConfig] = useState(null);
    let kf = window.kf;
    const accountId = kf.account._id;
    const application_id = kf.app._id;
    let processName = "Asset Request";
    let reportName = "Unavailable Assets Chart";
    const allIds = useRef();

    async function fetchIds() {
        let kf = window.kf;
        let fetchKFIds = {
          processId: await kf.app.getVariable("asset_req_process_id"),
          reportId: await kf.app.getVariable("unavailable_asset_req_chart_id"),
        };
        if (Object.values(fetchKFIds).some(value => value === '' || value === null || value === undefined)) {
        try {
          const process_list = kf.api(`/flow/2/${accountId}/process?_application_id=${application_id}`);
          const processListResp = await process_list;
      
          const idStruct = {
            fetchedProcessList: processListResp,
          };
      
          const processId = idStruct.fetchedProcessList.find((itm) => itm.Name === processName)._id;
        
          const requests = [
            kf.api(`/flow/2/${accountId}/process/${processId}/report?_application_id=${application_id}`),
          ];
      
          const [process_report_list] = await Promise.all(requests);
      
          const processResp = await process_report_list;
      
          const processReportId = processResp.find((itm) => itm.Name === reportName)._id;
      
          const fetchedIds = {
            processId: processId,
            reportId: processReportId,
          };
          kf.app.setVariable({
            "asset_req_process_id": processId ,
            "unavailable_asset_req_chart_id":processReportId ,
          });
          allIds.current = fetchedIds;
      return fetchedIds;
          //console.log("report id", allIds);
        } catch (error) {
          console.error("Fetch Ids error:", error);
        }
      } else{
        allIds.current = fetchKFIds;
      }
      };



  const fetchData = async () => {
    let kf = window.kf;
    let formIds = allIds.current;
    const apiUrl = "/process-report/2/"+accountId+"/"+formIds.processId+"/"+formIds.reportId+"?apply_preference=true&_application_id="+application_id;
    const headers = new Headers({
        "X-Access-Key-Id": "Akd0ce21f9-a691-48a2-b662-13b088074886",
        "X-Access-Key-Secret": "KLIQwUYLXV5KR0lEzTx1eHVMQL1LUP02waaB9A2x48jwxUuFqc5gw3gWqEr66gABLT4uxC3aweTuCKCrVdlzg",
    });

        const response = await kf.api(apiUrl, { headers:{
            "content-type": "application/json"
        } });
       
            const responseData = await response;
            setData(responseData.Data);

            // Create a dynamic chart configuration based on API response
            const dynamicConfig = {
                appendPadding: 10,
                color: ['#003C9C', '#66B1DB', '#ABE7FB','#FFDDD2','#E29578','#78290F'],
                data: responseData.Data,
                angleField: responseData.Values[0].Id,
                colorField: responseData.Columns[0].Id,
                radius: 0.8,
                autoFit: false,
                height:280,
                legend: {
                    layout: 'horizontal',
                    position: 'bottom',
                },
                label: false,
                interactions: [
                    {
                        type: 'element-active',
                    },
                ],
            };

            setChartConfig(dynamicConfig);
      
};


  useEffect(() => {
    fetchIds()
    .then(() =>{
        fetchData()
    })
    }, []);



    const separatorLineStyle = {
        height: '1px',
        backgroundColor: '#ddd',
        margin: '16px 0',
        marginLeft: '-50px'
    };

    const cardHeadStyle = {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        textAlign: 'left',
    };

    const titleStyle = {
        fontWeight: '600',
        fontSize: '13px',
        marginBottom: '15px',
        marginTop: '15px',
        marginLeft: '24px',
    };

    const emptyText = (
        <div>
          <img src={EmptyImage} style={{marginLeft: '115px'}}alt="Empty" />
          <p
            style={{
              fontSize: '13px',
              color: '#BAC2CB',
              marginLeft: '150px'
            }}
          >
            No data available
          </p>
        </div>
      );


      return (
        <div>
            <Card title="UNAVAILABLE ASSETS" headStyle={cardHeadStyle} style={titleStyle}>
                <div style={separatorLineStyle}></div>
                {data && data.length > 0 ? (
                    <Pie {...chartConfig} />
                ) : (
                    emptyText
                )}
            </Card>
        </div>
    );
};

export default App;
