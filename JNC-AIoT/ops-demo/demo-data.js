const DEMO_SCENARIOS = [
  {
    "id": "risk",
    "label": "夜間低氧預警",
    "description": "查看夜間溶氧趨勢與預測性增氧建議。",
    "state": {
      "ts": "2026-03-15T23:00:00",
      "site": "pond",
      "wqi": 88.0,
      "light": "green",
      "light_text": "綠燈・正常",
      "values": {
        "DO": 3.73,
        "pH": 7.5,
        "ORP": 304.6,
        "SC": 17.55,
        "temp": 26.58
      },
      "environment": {
        "氣溫": 26.1,
        "濕度": 78.0,
        "氣壓": 1013.5,
        "熱指數": 27.3
      },
      "probes_used": {
        "DO": 3,
        "pH": 3,
        "ORP": 3,
        "SC": 3
      },
      "aerator_on": false,
      "power_w": 18.0,
      "device_health": 100.0,
      "sensor_trust": {
        "DO1 即時值": 100,
        "DO2 即時值": 100,
        "DO3 即時值": 100,
        "pH1 即時值": 100,
        "pH2 即時值": 100,
        "pH3 即時值": 100,
        "ORP1 即時值": 100,
        "ORP2 即時值": 100,
        "ORP3 即時值": 100,
        "SC1 即時值": 100,
        "SC2 即時值": 100,
        "SC3 即時值": 100,
        "OA4 溫度": 100,
        "OA4 濕度": 100,
        "OA4 大氣壓力": 100,
        "OA4 熱指數": 100
      },
      "offline": false
    },
    "diagnoses": [],
    "forecast": {
      "ts": "2026-03-15T23:00:00",
      "site": "pond",
      "target": "DO",
      "now": 3.73,
      "h1": 3.4,
      "h3": 2.95,
      "h6": 2.85,
      "path": [
        3.4,
        3.14,
        2.95,
        2.82,
        2.79,
        2.85
      ],
      "hours_to_threshold": 3,
      "p_low": 1.0,
      "threshold": 3.0,
      "fail_prob": 0.0,
      "fail_target": "pH1 即時值",
      "probe_rul": {
        "DO1 即時值": {
          "rul_h": null,
          "slope_per_day": 0.004,
          "fail_prob": 0.0
        },
        "DO2 即時值": {
          "rul_h": null,
          "slope_per_day": -0.004,
          "fail_prob": 0.0
        },
        "DO3 即時值": {
          "rul_h": 6649.7,
          "slope_per_day": 0.003,
          "fail_prob": 0.0
        },
        "pH1 即時值": {
          "rul_h": 1724.4,
          "slope_per_day": -0.004,
          "fail_prob": 0.0
        },
        "pH2 即時值": {
          "rul_h": null,
          "slope_per_day": -0.0,
          "fail_prob": 0.0
        },
        "pH3 即時值": {
          "rul_h": 2592.2,
          "slope_per_day": 0.003,
          "fail_prob": 0.0
        },
        "ORP1 即時值": {
          "rul_h": 59187.2,
          "slope_per_day": -0.032,
          "fail_prob": 0.0
        },
        "ORP2 即時值": {
          "rul_h": null,
          "slope_per_day": -0.007,
          "fail_prob": 0.0
        },
        "ORP3 即時值": {
          "rul_h": null,
          "slope_per_day": -0.012,
          "fail_prob": 0.0
        },
        "SC1 即時值": {
          "rul_h": null,
          "slope_per_day": 0.002,
          "fail_prob": 0.0
        },
        "SC2 即時值": {
          "rul_h": 57884.4,
          "slope_per_day": 0.001,
          "fail_prob": 0.0
        },
        "SC3 即時值": {
          "rul_h": null,
          "slope_per_day": -0.004,
          "fail_prob": 0.0
        }
      },
      "engine": "LightGBM",
      "aerator": {
        "rul_h": 2284.2,
        "fail_prob": 0.0,
        "slope_w_per_day": -1.1,
        "now_w": 754.0,
        "baseline_w": 756.0,
        "evidence": "運轉功率約 754 W，24 小時趨勢每天 -1.1 W，比前 7 天基準 756 W 低 1 W，預計 2284 小時後低於 650 W"
      },
      "aerator_fail_prob": 0.0,
      "ops_risk": {
        "expected_low_h": 3.8,
        "expected_crit_h": 0.0,
        "expected_loss": 381,
        "level": "中",
        "breakdown": {
          "水質損失": 381,
          "增氧電費": 0,
          "設備故障風險": 0
        }
      }
    },
    "decisions": [
      {
        "設備": "增氧機",
        "動作": "啟動",
        "時間": "立即，持續 3 小時",
        "幅度": "全速",
        "理由": "預計 3 小時後低於門檻；預測 1／3／6 小時 DO 為 3.4／2.95／2.85 mg/L，6 小時內低於 3.0 的機率 100%；3 支可信探頭一致（融合 DO = 3.73 mg/L）",
        "預期效果": "3 小時內 DO 約回升 0.29 mg/L，避開低溶氧",
        "風險": "中",
        "人工確認": true,
        "Fallback": "DO 資料中斷超過 1 小時或 DO < 2.5：PLC 維持增氧機運轉並通知值班人員",
        "類別": "行動控制",
        "執行模式": "人工確認",
        "優先級": 2,
        "能耗_kWh": 2.2800000000000002,
        "編號": "20260315-23-01"
      }
    ],
    "orders": [
      {
        "工單編號": "WO-20260315-23-01",
        "優先級": "P2",
        "對象": "增氧機",
        "工作": "啟動",
        "期限": "立即，持續 3 小時",
        "派工": "值班人員",
        "備品": "—",
        "能耗_kWh": 2.2800000000000002,
        "電費_元": 9.1,
        "說明": "【人工確認｜P2】增氧機 啟動（立即，持續 3 小時，全速）。原因：預計 3 小時後低於門檻；預測 1／3／6 小時 DO 為 3.4／2.95／2.85 mg/L，6 小時內低於 3.0 的機率 100%；3 支可信探頭一致（融合 DO = 3.73 mg/L）。預期：3 小時內 DO 約回升 0.29 mg/L，避開低溶氧。風險：中。Fallback：DO 資料中斷超過 1 小時或 DO < 2.5：PLC 維持增氧機運轉並通知值班人員。",
        "執行模式": "人工確認"
      }
    ],
    "probes": [
      {
        "id": "DO1",
        "value": 3.6,
        "trust": 100
      },
      {
        "id": "DO2",
        "value": 3.73,
        "trust": 100
      },
      {
        "id": "DO3",
        "value": 3.79,
        "trust": 100
      }
    ],
    "history": [
      {
        "time": "2026-03-15T00:00:00",
        "value": 3.4
      },
      {
        "time": "2026-03-15T01:00:00",
        "value": 3.17
      },
      {
        "time": "2026-03-15T02:00:00",
        "value": 2.93
      },
      {
        "time": "2026-03-15T03:00:00",
        "value": 2.81
      },
      {
        "time": "2026-03-15T04:00:00",
        "value": 2.8
      },
      {
        "time": "2026-03-15T05:00:00",
        "value": 2.86
      },
      {
        "time": "2026-03-15T06:00:00",
        "value": 2.99
      },
      {
        "time": "2026-03-15T07:00:00",
        "value": 3.17
      },
      {
        "time": "2026-03-15T08:00:00",
        "value": 3.43
      },
      {
        "time": "2026-03-15T09:00:00",
        "value": 3.78
      },
      {
        "time": "2026-03-15T10:00:00",
        "value": 4.09
      },
      {
        "time": "2026-03-15T11:00:00",
        "value": 4.39
      },
      {
        "time": "2026-03-15T12:00:00",
        "value": 4.76
      },
      {
        "time": "2026-03-15T13:00:00",
        "value": 4.97
      },
      {
        "time": "2026-03-15T14:00:00",
        "value": 5.17
      },
      {
        "time": "2026-03-15T15:00:00",
        "value": 5.25
      },
      {
        "time": "2026-03-15T16:00:00",
        "value": 5.31
      },
      {
        "time": "2026-03-15T17:00:00",
        "value": 5.29
      },
      {
        "time": "2026-03-15T18:00:00",
        "value": 5.12
      },
      {
        "time": "2026-03-15T19:00:00",
        "value": 5.03
      },
      {
        "time": "2026-03-15T20:00:00",
        "value": 4.67
      },
      {
        "time": "2026-03-15T21:00:00",
        "value": 4.39
      },
      {
        "time": "2026-03-15T22:00:00",
        "value": 4.03
      },
      {
        "time": "2026-03-15T23:00:00",
        "value": 3.73
      }
    ]
  },
  {
    "id": "probe",
    "label": "DO3 探頭失效",
    "description": "比對三支探頭，查看異常讀值如何被排除。",
    "state": {
      "ts": "2026-03-16T13:00:00",
      "site": "pond",
      "wqi": 100.0,
      "light": "green",
      "light_text": "綠燈・正常",
      "values": {
        "DO": 4.94,
        "pH": 7.63,
        "ORP": 325.15,
        "SC": 17.4,
        "temp": 27.87
      },
      "environment": {
        "氣溫": 29.1,
        "濕度": 69.0,
        "氣壓": 1013.7,
        "熱指數": 30.3
      },
      "probes_used": {
        "DO": 2,
        "pH": 3,
        "ORP": 3,
        "SC": 3
      },
      "aerator_on": false,
      "power_w": 16.0,
      "device_health": 92.0,
      "sensor_trust": {
        "DO1 即時值": 100,
        "DO2 即時值": 100,
        "DO3 即時值": 0,
        "pH1 即時值": 100,
        "pH2 即時值": 100,
        "pH3 即時值": 100,
        "ORP1 即時值": 100,
        "ORP2 即時值": 100,
        "ORP3 即時值": 100,
        "SC1 即時值": 100,
        "SC2 即時值": 100,
        "SC3 即時值": 100,
        "OA4 溫度": 100,
        "OA4 濕度": 100,
        "OA4 大氣壓力": 100,
        "OA4 熱指數": 100
      },
      "offline": false
    },
    "diagnoses": [
      {
        "ts": "2026-03-16T13:00:00",
        "type": "sensor_fault",
        "target": "DO3 即時值",
        "cause": "探頭失效（離水、損壞、接線鬆脫或主機凍結）",
        "evidence": [
          "DO3 即時值 = 0.00，超出物理範圍 (0.05, 20.0)"
        ],
        "confidence": 0.9,
        "duration_h": 11
      }
    ],
    "forecast": {
      "ts": "2026-03-16T13:00:00",
      "site": "pond",
      "target": "DO",
      "now": 4.94,
      "h1": 5.13,
      "h3": 5.25,
      "h6": 4.9,
      "path": [
        5.13,
        5.24,
        5.25,
        5.09,
        5.09,
        4.9
      ],
      "hours_to_threshold": null,
      "p_low": 0.0,
      "threshold": 3.0,
      "fail_prob": 0.0,
      "fail_target": "pH1 即時值",
      "probe_rul": {
        "DO1 即時值": {
          "rul_h": null,
          "slope_per_day": 0.011,
          "fail_prob": 0.0
        },
        "DO2 即時值": {
          "rul_h": 12463.3,
          "slope_per_day": 0.002,
          "fail_prob": 0.0
        },
        "DO3 即時值": {
          "rul_h": 6315.9,
          "slope_per_day": 0.004,
          "fail_prob": 0.0
        },
        "pH1 即時值": {
          "rul_h": 1135.4,
          "slope_per_day": -0.007,
          "fail_prob": 0.0
        },
        "pH2 即時值": {
          "rul_h": 87767.0,
          "slope_per_day": 0.0,
          "fail_prob": 0.0
        },
        "pH3 即時值": {
          "rul_h": 2008.2,
          "slope_per_day": 0.004,
          "fail_prob": 0.0
        },
        "ORP1 即時值": {
          "rul_h": null,
          "slope_per_day": 0.0,
          "fail_prob": 0.0
        },
        "ORP2 即時值": {
          "rul_h": 139298.3,
          "slope_per_day": 0.014,
          "fail_prob": 0.0
        },
        "ORP3 即時值": {
          "rul_h": null,
          "slope_per_day": -0.005,
          "fail_prob": 0.0
        },
        "SC1 即時值": {
          "rul_h": 36410.0,
          "slope_per_day": -0.002,
          "fail_prob": 0.0
        },
        "SC2 即時值": {
          "rul_h": 38625.1,
          "slope_per_day": 0.002,
          "fail_prob": 0.0
        },
        "SC3 即時值": {
          "rul_h": null,
          "slope_per_day": -0.005,
          "fail_prob": 0.0
        }
      },
      "engine": "LightGBM",
      "aerator": {
        "rul_h": null,
        "fail_prob": 0.0,
        "slope_w_per_day": 6.4,
        "now_w": 756.0,
        "baseline_w": 755.0,
        "evidence": "運轉功率約 756 W，24 小時趨勢每天 +6.4 W，比前 7 天基準 755 W 高 1 W"
      },
      "aerator_fail_prob": 0.0,
      "ops_risk": {
        "expected_low_h": 0.0,
        "expected_crit_h": 0.0,
        "expected_loss": 0,
        "level": "低",
        "breakdown": {
          "水質損失": 0,
          "增氧電費": 0,
          "設備故障風險": 0
        }
      }
    },
    "decisions": [
      {
        "設備": "DO3 探頭",
        "動作": "現場檢查",
        "時間": "24 小時內",
        "幅度": "—",
        "理由": "探頭失效（離水、損壞、接線鬆脫或主機凍結）：DO3 即時值 = 0.00，超出物理範圍 (0.05, 20.0)（診斷可信度 0.90）",
        "預期效果": "恢復三探頭互相比對；維修前已自動排除此探頭",
        "風險": "低",
        "人工確認": true,
        "Fallback": "維修前以其餘探頭中位數判斷",
        "類別": "管理優先",
        "執行模式": "人工確認",
        "優先級": 2,
        "派工": "水質技術員",
        "備品": "DO 探頭膜片與電解液",
        "能耗_kWh": 0.0,
        "編號": "20260316-13-01"
      },
      {
        "設備": "增氧機",
        "動作": "維持停機",
        "時間": "下一小時重新評估",
        "幅度": "—",
        "理由": "2 支可信探頭一致（融合 DO = 4.94 mg/L）；預測 1／3／6 小時 DO 為 5.13／5.25／4.9 mg/L，6 小時內低於 3.0 的機率 0%",
        "預期效果": "水質穩定",
        "風險": "低",
        "人工確認": false,
        "Fallback": "DO 資料中斷超過 1 小時或 DO < 2.5：PLC 維持增氧機運轉並通知值班人員",
        "類別": "行動控制",
        "執行模式": "自動執行",
        "優先級": 4,
        "能耗_kWh": 0.0,
        "編號": "20260316-13-02"
      }
    ],
    "orders": [
      {
        "工單編號": "WO-20260316-13-01",
        "優先級": "P2",
        "對象": "DO3 探頭",
        "工作": "現場檢查",
        "期限": "24 小時內",
        "派工": "水質技術員",
        "備品": "DO 探頭膜片與電解液",
        "能耗_kWh": 0.0,
        "電費_元": 0.0,
        "說明": "【人工確認｜P2】DO3 探頭 現場檢查（24 小時內，—）。原因：探頭失效（離水、損壞、接線鬆脫或主機凍結）：DO3 即時值 = 0.00，超出物理範圍 (0.05, 20.0)（診斷可信度 0.90）。預期：恢復三探頭互相比對；維修前已自動排除此探頭。風險：低。Fallback：維修前以其餘探頭中位數判斷。",
        "執行模式": "人工確認"
      }
    ],
    "probes": [
      {
        "id": "DO1",
        "value": 4.91,
        "trust": 100
      },
      {
        "id": "DO2",
        "value": 4.96,
        "trust": 100
      },
      {
        "id": "DO3",
        "value": 0.0,
        "trust": 0
      }
    ],
    "history": [
      {
        "time": "2026-03-15T14:00:00",
        "value": 5.17
      },
      {
        "time": "2026-03-15T15:00:00",
        "value": 5.25
      },
      {
        "time": "2026-03-15T16:00:00",
        "value": 5.31
      },
      {
        "time": "2026-03-15T17:00:00",
        "value": 5.29
      },
      {
        "time": "2026-03-15T18:00:00",
        "value": 5.12
      },
      {
        "time": "2026-03-15T19:00:00",
        "value": 5.03
      },
      {
        "time": "2026-03-15T20:00:00",
        "value": 4.67
      },
      {
        "time": "2026-03-15T21:00:00",
        "value": 4.39
      },
      {
        "time": "2026-03-15T22:00:00",
        "value": 4.03
      },
      {
        "time": "2026-03-15T23:00:00",
        "value": 3.73
      },
      {
        "time": "2026-03-16T00:00:00",
        "value": 3.38
      },
      {
        "time": "2026-03-16T01:00:00",
        "value": 3.15
      },
      {
        "time": "2026-03-16T02:00:00",
        "value": 2.98
      },
      {
        "time": "2026-03-16T03:00:00",
        "value": 2.77
      },
      {
        "time": "2026-03-16T04:00:00",
        "value": 2.71
      },
      {
        "time": "2026-03-16T05:00:00",
        "value": 2.83
      },
      {
        "time": "2026-03-16T06:00:00",
        "value": 2.9
      },
      {
        "time": "2026-03-16T07:00:00",
        "value": 3.12
      },
      {
        "time": "2026-03-16T08:00:00",
        "value": 3.34
      },
      {
        "time": "2026-03-16T09:00:00",
        "value": 3.67
      },
      {
        "time": "2026-03-16T10:00:00",
        "value": 4.0
      },
      {
        "time": "2026-03-16T11:00:00",
        "value": 4.38
      },
      {
        "time": "2026-03-16T12:00:00",
        "value": 4.66
      },
      {
        "time": "2026-03-16T13:00:00",
        "value": 4.94
      }
    ]
  },
  {
    "id": "offline",
    "label": "感測主機斷線",
    "description": "查看資料中斷時的備援建議與通訊檢查工單。",
    "state": {
      "ts": "2026-03-16T13:00:00",
      "site": "pond",
      "wqi": null,
      "light": "gray",
      "light_text": "灰燈・無資料",
      "values": {
        "DO": null,
        "pH": null,
        "ORP": null,
        "SC": null,
        "temp": null
      },
      "environment": {
        "氣溫": null,
        "濕度": null,
        "氣壓": null,
        "熱指數": null
      },
      "probes_used": {
        "DO": 0,
        "pH": 0,
        "ORP": 0,
        "SC": 0
      },
      "aerator_on": null,
      "power_w": null,
      "device_health": null,
      "sensor_trust": {
        "DO1 即時值": null,
        "DO2 即時值": null,
        "DO3 即時值": null,
        "pH1 即時值": null,
        "pH2 即時值": null,
        "pH3 即時值": null,
        "ORP1 即時值": null,
        "ORP2 即時值": null,
        "ORP3 即時值": null,
        "SC1 即時值": null,
        "SC2 即時值": null,
        "SC3 即時值": null,
        "OA4 溫度": null,
        "OA4 濕度": null,
        "OA4 大氣壓力": null,
        "OA4 熱指數": null
      },
      "offline": true
    },
    "diagnoses": [
      {
        "ts": "2026-03-16T13:00:00",
        "type": "offline",
        "target": "ALL",
        "cause": "感測主機斷線或通訊中斷",
        "evidence": [
          "整列無資料（缺漏或全部為 0）"
        ],
        "confidence": 0.95,
        "duration_h": 4
      }
    ],
    "forecast": {
      "ts": "2026-03-16T13:00:00",
      "site": "pond",
      "target": "DO",
      "now": null,
      "h1": null,
      "h3": null,
      "h6": null,
      "path": [
        null,
        null,
        null,
        null,
        null,
        null
      ],
      "hours_to_threshold": null,
      "p_low": null,
      "threshold": 3.0,
      "fail_prob": 0.0,
      "fail_target": "pH1 即時值",
      "probe_rul": {
        "DO1 即時值": {
          "rul_h": null,
          "slope_per_day": 0.004,
          "fail_prob": 0.0
        },
        "DO2 即時值": {
          "rul_h": null,
          "slope_per_day": -0.004,
          "fail_prob": 0.0
        },
        "DO3 即時值": {
          "rul_h": 1617.9,
          "slope_per_day": 0.014,
          "fail_prob": 0.0
        },
        "pH1 即時值": {
          "rul_h": 1014.3,
          "slope_per_day": -0.007,
          "fail_prob": 0.0
        },
        "pH2 即時值": {
          "rul_h": 12585.8,
          "slope_per_day": 0.001,
          "fail_prob": 0.0
        },
        "pH3 即時值": {
          "rul_h": 1604.9,
          "slope_per_day": 0.005,
          "fail_prob": 0.0
        },
        "ORP1 即時值": {
          "rul_h": 159363.5,
          "slope_per_day": -0.012,
          "fail_prob": 0.0
        },
        "ORP2 即時值": {
          "rul_h": 94457.8,
          "slope_per_day": 0.02,
          "fail_prob": 0.0
        },
        "ORP3 即時值": {
          "rul_h": null,
          "slope_per_day": -0.024,
          "fail_prob": 0.0
        },
        "SC1 即時值": {
          "rul_h": 148747.8,
          "slope_per_day": -0.0,
          "fail_prob": 0.0
        },
        "SC2 即時值": {
          "rul_h": 24479.0,
          "slope_per_day": 0.003,
          "fail_prob": 0.0
        },
        "SC3 即時值": {
          "rul_h": null,
          "slope_per_day": -0.005,
          "fail_prob": 0.0
        }
      },
      "engine": "LightGBM",
      "aerator": {
        "rul_h": null,
        "fail_prob": 0.0,
        "slope_w_per_day": 6.4,
        "now_w": 756.0,
        "baseline_w": 755.0,
        "evidence": "運轉功率約 756 W，24 小時趨勢每天 +6.4 W，比前 7 天基準 755 W 高 1 W"
      },
      "aerator_fail_prob": 0.0,
      "ops_risk": {
        "expected_low_h": null,
        "expected_crit_h": null,
        "expected_loss": null,
        "level": "高",
        "breakdown": {},
        "note": "無水質資料，風險無法估計，依 Fallback 規則處理"
      }
    },
    "decisions": [
      {
        "設備": "增氧機",
        "動作": "啟動並維持運轉",
        "時間": "立即，直到資料恢復",
        "幅度": "全速",
        "理由": "感測主機斷線（已 4 小時），無法判斷水質",
        "預期效果": "避免在無監測下發生低溶氧",
        "風險": "高",
        "人工確認": false,
        "Fallback": "PLC 安全連鎖：維持增氧機運轉，值班人員 30 分鐘內到場確認",
        "類別": "行動控制",
        "執行模式": "Fallback",
        "優先級": 1,
        "能耗_kWh": 4.5600000000000005,
        "編號": "20260316-13-01"
      },
      {
        "設備": "感測主機",
        "動作": "檢查通訊與電源",
        "時間": "1 小時內",
        "幅度": "—",
        "理由": "感測主機斷線（已 4 小時），無法判斷水質",
        "預期效果": "恢復監測",
        "風險": "中",
        "人工確認": true,
        "Fallback": "恢復前維持 Fallback 規則",
        "類別": "管理優先",
        "執行模式": "人工確認",
        "優先級": 1,
        "派工": "值班人員",
        "備品": "—",
        "能耗_kWh": 0.0,
        "編號": "20260316-13-02"
      }
    ],
    "orders": [
      {
        "工單編號": "WO-20260316-13-01",
        "優先級": "P1",
        "對象": "增氧機",
        "工作": "啟動並維持運轉",
        "期限": "立即，直到資料恢復",
        "派工": "值班人員",
        "備品": "—",
        "能耗_kWh": 4.5600000000000005,
        "電費_元": 18.2,
        "說明": "【Fallback｜P1】增氧機 啟動並維持運轉（立即，直到資料恢復，全速）。原因：感測主機斷線（已 4 小時），無法判斷水質。預期：避免在無監測下發生低溶氧。風險：高。Fallback：PLC 安全連鎖：維持增氧機運轉，值班人員 30 分鐘內到場確認。",
        "執行模式": "Fallback"
      },
      {
        "工單編號": "WO-20260316-13-02",
        "優先級": "P1",
        "對象": "感測主機",
        "工作": "檢查通訊與電源",
        "期限": "1 小時內",
        "派工": "值班人員",
        "備品": "—",
        "能耗_kWh": 0.0,
        "電費_元": 0.0,
        "說明": "【人工確認｜P1】感測主機 檢查通訊與電源（1 小時內，—）。原因：感測主機斷線（已 4 小時），無法判斷水質。預期：恢復監測。風險：中。Fallback：恢復前維持 Fallback 規則。",
        "執行模式": "人工確認"
      }
    ],
    "probes": [
      {
        "id": "DO1",
        "value": null,
        "trust": null
      },
      {
        "id": "DO2",
        "value": null,
        "trust": null
      },
      {
        "id": "DO3",
        "value": null,
        "trust": null
      }
    ],
    "history": [
      {
        "time": "2026-03-15T14:00:00",
        "value": 5.17
      },
      {
        "time": "2026-03-15T15:00:00",
        "value": 5.25
      },
      {
        "time": "2026-03-15T16:00:00",
        "value": 5.31
      },
      {
        "time": "2026-03-15T17:00:00",
        "value": 5.29
      },
      {
        "time": "2026-03-15T18:00:00",
        "value": 5.12
      },
      {
        "time": "2026-03-15T19:00:00",
        "value": 5.03
      },
      {
        "time": "2026-03-15T20:00:00",
        "value": 4.67
      },
      {
        "time": "2026-03-15T21:00:00",
        "value": 4.39
      },
      {
        "time": "2026-03-15T22:00:00",
        "value": 4.03
      },
      {
        "time": "2026-03-15T23:00:00",
        "value": 3.73
      },
      {
        "time": "2026-03-16T00:00:00",
        "value": 3.38
      },
      {
        "time": "2026-03-16T01:00:00",
        "value": 3.15
      },
      {
        "time": "2026-03-16T02:00:00",
        "value": 2.98
      },
      {
        "time": "2026-03-16T03:00:00",
        "value": 2.81
      },
      {
        "time": "2026-03-16T04:00:00",
        "value": 2.71
      },
      {
        "time": "2026-03-16T05:00:00",
        "value": 2.83
      },
      {
        "time": "2026-03-16T06:00:00",
        "value": 2.94
      },
      {
        "time": "2026-03-16T07:00:00",
        "value": 3.13
      },
      {
        "time": "2026-03-16T08:00:00",
        "value": 3.35
      },
      {
        "time": "2026-03-16T09:00:00",
        "value": 3.69
      },
      {
        "time": "2026-03-16T10:00:00",
        "value": null
      },
      {
        "time": "2026-03-16T11:00:00",
        "value": null
      },
      {
        "time": "2026-03-16T12:00:00",
        "value": null
      },
      {
        "time": "2026-03-16T13:00:00",
        "value": null
      }
    ]
  },
  {
    "id": "normal",
    "label": "正常巡檢",
    "description": "查看水質、探頭可信度與設備狀態。",
    "state": {
      "ts": "2026-03-16T13:00:00",
      "site": "pond",
      "wqi": 100.0,
      "light": "green",
      "light_text": "綠燈・正常",
      "values": {
        "DO": 4.96,
        "pH": 7.63,
        "ORP": 325.15,
        "SC": 17.4,
        "temp": 27.87
      },
      "environment": {
        "氣溫": 29.1,
        "濕度": 69.0,
        "氣壓": 1013.7,
        "熱指數": 30.3
      },
      "probes_used": {
        "DO": 3,
        "pH": 3,
        "ORP": 3,
        "SC": 3
      },
      "aerator_on": false,
      "power_w": 16.0,
      "device_health": 100.0,
      "sensor_trust": {
        "DO1 即時值": 100,
        "DO2 即時值": 100,
        "DO3 即時值": 100,
        "pH1 即時值": 100,
        "pH2 即時值": 100,
        "pH3 即時值": 100,
        "ORP1 即時值": 100,
        "ORP2 即時值": 100,
        "ORP3 即時值": 100,
        "SC1 即時值": 100,
        "SC2 即時值": 100,
        "SC3 即時值": 100,
        "OA4 溫度": 100,
        "OA4 濕度": 100,
        "OA4 大氣壓力": 100,
        "OA4 熱指數": 100
      },
      "offline": false
    },
    "diagnoses": [],
    "forecast": {
      "ts": "2026-03-16T13:00:00",
      "site": "pond",
      "target": "DO",
      "now": 4.96,
      "h1": 5.14,
      "h3": 5.27,
      "h6": 4.93,
      "path": [
        5.14,
        5.26,
        5.27,
        5.12,
        5.11,
        4.93
      ],
      "hours_to_threshold": null,
      "p_low": 0.0,
      "threshold": 3.0,
      "fail_prob": 0.0,
      "fail_target": "pH1 即時值",
      "probe_rul": {
        "DO1 即時值": {
          "rul_h": null,
          "slope_per_day": 0.007,
          "fail_prob": 0.0
        },
        "DO2 即時值": {
          "rul_h": null,
          "slope_per_day": -0.002,
          "fail_prob": 0.0
        },
        "DO3 即時值": {
          "rul_h": 1937.8,
          "slope_per_day": 0.012,
          "fail_prob": 0.0
        },
        "pH1 即時值": {
          "rul_h": 1135.4,
          "slope_per_day": -0.007,
          "fail_prob": 0.0
        },
        "pH2 即時值": {
          "rul_h": 87767.0,
          "slope_per_day": 0.0,
          "fail_prob": 0.0
        },
        "pH3 即時值": {
          "rul_h": 2008.2,
          "slope_per_day": 0.004,
          "fail_prob": 0.0
        },
        "ORP1 即時值": {
          "rul_h": null,
          "slope_per_day": 0.0,
          "fail_prob": 0.0
        },
        "ORP2 即時值": {
          "rul_h": 139298.3,
          "slope_per_day": 0.014,
          "fail_prob": 0.0
        },
        "ORP3 即時值": {
          "rul_h": null,
          "slope_per_day": -0.005,
          "fail_prob": 0.0
        },
        "SC1 即時值": {
          "rul_h": 36410.0,
          "slope_per_day": -0.002,
          "fail_prob": 0.0
        },
        "SC2 即時值": {
          "rul_h": 38625.1,
          "slope_per_day": 0.002,
          "fail_prob": 0.0
        },
        "SC3 即時值": {
          "rul_h": null,
          "slope_per_day": -0.005,
          "fail_prob": 0.0
        }
      },
      "engine": "LightGBM",
      "aerator": {
        "rul_h": null,
        "fail_prob": 0.0,
        "slope_w_per_day": 6.4,
        "now_w": 756.0,
        "baseline_w": 755.0,
        "evidence": "運轉功率約 756 W，24 小時趨勢每天 +6.4 W，比前 7 天基準 755 W 高 1 W"
      },
      "aerator_fail_prob": 0.0,
      "ops_risk": {
        "expected_low_h": 0.0,
        "expected_crit_h": 0.0,
        "expected_loss": 0,
        "level": "低",
        "breakdown": {
          "水質損失": 0,
          "增氧電費": 0,
          "設備故障風險": 0
        }
      }
    },
    "decisions": [
      {
        "設備": "增氧機",
        "動作": "維持停機",
        "時間": "下一小時重新評估",
        "幅度": "—",
        "理由": "3 支可信探頭一致（融合 DO = 4.96 mg/L）；預測 1／3／6 小時 DO 為 5.14／5.27／4.93 mg/L，6 小時內低於 3.0 的機率 0%",
        "預期效果": "水質穩定",
        "風險": "低",
        "人工確認": false,
        "Fallback": "DO 資料中斷超過 1 小時或 DO < 2.5：PLC 維持增氧機運轉並通知值班人員",
        "類別": "行動控制",
        "執行模式": "自動執行",
        "優先級": 4,
        "能耗_kWh": 0.0,
        "編號": "20260316-13-01"
      }
    ],
    "orders": [],
    "probes": [
      {
        "id": "DO1",
        "value": 4.91,
        "trust": 100
      },
      {
        "id": "DO2",
        "value": 4.96,
        "trust": 100
      },
      {
        "id": "DO3",
        "value": 5.03,
        "trust": 100
      }
    ],
    "history": [
      {
        "time": "2026-03-15T14:00:00",
        "value": 5.17
      },
      {
        "time": "2026-03-15T15:00:00",
        "value": 5.25
      },
      {
        "time": "2026-03-15T16:00:00",
        "value": 5.31
      },
      {
        "time": "2026-03-15T17:00:00",
        "value": 5.29
      },
      {
        "time": "2026-03-15T18:00:00",
        "value": 5.12
      },
      {
        "time": "2026-03-15T19:00:00",
        "value": 5.03
      },
      {
        "time": "2026-03-15T20:00:00",
        "value": 4.67
      },
      {
        "time": "2026-03-15T21:00:00",
        "value": 4.39
      },
      {
        "time": "2026-03-15T22:00:00",
        "value": 4.03
      },
      {
        "time": "2026-03-15T23:00:00",
        "value": 3.73
      },
      {
        "time": "2026-03-16T00:00:00",
        "value": 3.38
      },
      {
        "time": "2026-03-16T01:00:00",
        "value": 3.15
      },
      {
        "time": "2026-03-16T02:00:00",
        "value": 2.98
      },
      {
        "time": "2026-03-16T03:00:00",
        "value": 2.81
      },
      {
        "time": "2026-03-16T04:00:00",
        "value": 2.71
      },
      {
        "time": "2026-03-16T05:00:00",
        "value": 2.83
      },
      {
        "time": "2026-03-16T06:00:00",
        "value": 2.94
      },
      {
        "time": "2026-03-16T07:00:00",
        "value": 3.13
      },
      {
        "time": "2026-03-16T08:00:00",
        "value": 3.35
      },
      {
        "time": "2026-03-16T09:00:00",
        "value": 3.69
      },
      {
        "time": "2026-03-16T10:00:00",
        "value": 4.03
      },
      {
        "time": "2026-03-16T11:00:00",
        "value": 4.37
      },
      {
        "time": "2026-03-16T12:00:00",
        "value": 4.67
      },
      {
        "time": "2026-03-16T13:00:00",
        "value": 4.96
      }
    ]
  }
];
