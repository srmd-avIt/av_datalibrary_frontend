import * as React from "react";
import { useState, useEffect, useMemo } from "react";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./components/Dashboard";
// And change it to a named import like this:
import { ClickUpListViewUpdated } from "./components/ClickUpListViewUpdated";
import { AIAssistant } from "./components/AIAssistant";
import { UserManagement } from "./components/UserManagement";
import { DetailsSidebar } from "./components/DetailsSidebar";
import { DevelopmentBanner } from "./components/DevelopmentBanner";
import { MobileNavigation } from "./components/MobileNavigation";
import { ResponsiveLayout, useMobile } from "./components/ResponsiveLayout";
import { InstallPrompt } from "./components/InstallPrompt";
import { Button } from "./components/ui/button";
import { Menu, X, AlertTriangle, Key } from "lucide-react";
import { getColorForString } from "./components/ui/utils";
import { EventTimeline } from "./components/EventTimeline";
import { SatsangDashboard } from "./components/SatsangDashboard";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./components/ui/card";
import { useAuth } from "./contexts/AuthContext";
import { toast } from "sonner";

// --- Import the updated dialog ---
import { ManageColumnsDialog, SaveConfig } from "./components/ManageColumnsDialog";
import { GoogleSheetForm } from "./components/Googlesheetform";

const API_BASE_URL = ((import.meta as any).env?.VITE_API_URL) || "";

// ===================================================================================
// --- 1. VIEW CONFIGURATIONS & HELPERS ---
// ===================================================================================
const categoryTagRenderer = (value: string | string[] | null | undefined) => {
    if (value === null || value === undefined || value === "") return <span className="text-slate-500"></span>;

    const getTextColorForBg = (hex: string): string => {
        if (!hex || hex.length < 7) return "#0f172a";
        const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
        return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.7 ? "#f7f9fcff" : "#f1f5f9";
    };

    const values = Array.isArray(value)
        ? value.map(v => String(v).trim()).filter(Boolean)
        : String(value)
            .split(',')
            .map(v => v.trim())
            .filter(Boolean);

    if (!values.length) return <span className="text-slate-500"></span>;

    return (
        <div className="flex flex-wrap justify-center gap-1.5">
            {values.map((val, index) => {
                const bgColor = getColorForString(val);
                return (
                    <div key={index} className="inline-block whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold border backdrop-blur-sm" style={{ backgroundColor: `${bgColor}40`, borderColor: `${bgColor}66`, color: getTextColorForBg(bgColor) }}>
                        {val}
                    </div>
                );
            })}
        </div>
    );
};

const VIEW_CONFIGS: Record<string, any> = {
  events: {
    title: "Events",
    apiEndpoint: "/events",
    idKey: "EventID",
    detailsType: "event",
    columns: [
      {key:"EventID", label:"Event ID", sortable:true, editable:true},
      {key:"SubmittedDate", label:"Submitted Date", sortable:true, editable:true},
       { key: "Yr", label: "Year", sortable: true, editable: true }, 
       
        { key: "NewEventCategory", label: "New Event Category", sortable: true, filterable: true, render: categoryTagRenderer, editable: true },
        {key:"NewEventFrom", label:"Event From", sortable:true, editable:true},
        { key: "NewEventTo", label: "Event To", sortable: true, editable: true },
       { key: "FromDate", label: "From Date", sortable: true, editable: true }, 
       { key: "ToDate", label: "To Date", sortable: true, editable: true }, 
       { key: "EventName", label: "Event Name", sortable: true, editable: true }, 
        { key: "EventCode", label: "Event Code", sortable: true, editable: true }, 
       { key: "EventRemarks", label: "Event Remarks", sortable: true, editable: true },
       {key:"EventMonth", label:"Event Month", sortable:true, editable:true},
       {key:"CommonID", label:"CommonID", sortable:true, editable:true},
       {key:"IsSubEvent1", label:"Is Sub Event 1", sortable:true, editable:true},
       {key:"IsAudioRecorded", label:"Is Audio Recorded", sortable:true, editable:true},
       {key:"PravachanCount", label:"Pravachan Count", sortable:true, editable:true},
       {key:"UdhgoshCount", label:"Udhgosh Count", sortable:true, editable:true},
       {key:"PaglaCount", label:"Pagla Count", sortable:true, editable:true},
       {key:"PratisthaCount", label:"Pratistha Count", sortable:true, editable:true},
       {key:"SummaryRemarks", label:"Summary Remarks", sortable:true, editable:true},
       {Key:"Pra-SU-duration" , label:"Pra-SU-Duration", sortable:true, editable:true},
       {key:"LastModifiedBy", label:"Last Modified By", sortable:true, editable:false},
        {key:"LastModifiedTimestamp", label:"Last Modified Timestamp", sortable:true, editable:false}, 

    ],
  },
  satsang_dashboard: {
  title: "Satsang Dashboard",
  apiEndpoint: "/newmedialog/satsang-dashboard", // Added this
  idKey: "MLUniqueID",
  detailsType: "medialog",
  // Copy the columns here so the Column Management UI can see them
 columns: [
      { key: "Yr", label: "Year", sortable: true, editable: true },

      {
        key: "EventName - EventCode", label: "Event Name - EventCode", sortable: true, editable: true,
        render: (_v: any, row: any) => {
          const en = row.EventName || row.EventRefName || "";
          const ec = row.EventCode || row.fkEventCode || "";
          return `${en}${en && ec ? " - " : ""}${ec}`;
        },
      },
      { key: "MLUniqueID", label: "MLUniqueID", sortable: true, editable: true },
      { key: "fkDigitalRecordingCode", label: "DR Code", sortable: true, editable: true },
      { key: "ContentFrom", label: "Content From", sortable: true, editable: true },
      { key: "ContentTo", label: "Content To", sortable: true, editable: true }, 
      {
        key: "DetailSub", label: "Detail - SubDetail", sortable: true, editable: true,
        render: (_v: any, row: any) => {
          const d = row.Detail || row.DetailMain || "";
          const s = row.SubDetail || row.DetailSub || "";
          return `${d}${d && s ? " - " : ""}${s}`;
        },
      },
      { key: "Topic", label: "Topic", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Number", label: "Number", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkGranth", label: "Granth", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Language", label: "Language", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "SubDuration", label: "Sub Duration", sortable: true, editable: true },
      { key: "Segment Category", label: "Segment Category", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "FootageType", label: "Footage Type", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkOccasion", label: "Occasion", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "NewEventCategory", label: "New Event Category", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkCountry", label: "Country", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkState", label: "State", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkCity", label: "City", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Venue", label: "Venue", sortable: true, editable: true },
      { key: "Guidance", label: "Guidance", sortable: true, editable: true },
      { key: "Remarks", label: "Remarks", sortable: true, editable: true },
      {key:"EventRefMLID", label:"EventRefMLID", sortable:true, editable:true},
      { key: "Synopsis", label: "Synopsis", sortable: true, editable: true },
      { key: "Keywords", label: "Keywords", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "SatsangStart", label: "Satsang Start Words", sortable: true, editable: true },
      { key: "SatsangEnd", label: "Satsang End Words", sortable: true, editable: true },
      { key: "AudioWAVDRCode", label: "Audio WAV Code", sortable: true, editable: true },
      { key: "AudioMP3DRCode", label: "Audio MP3 Code", sortable: true, editable: true },
      { key: "Masterquality", label: "DR Master Quality", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Dimension", label: "Dimension", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "DistributionDriveLink", label: "DR Distribution Link", sortable: true, editable: true },
      { key: "NewEventFrom", label: "Event From Date", sortable: true, editable: true },
      { key: "NewEventTo", label: "Event To Date", sortable: true, editable: true },
    ],
},
  medialog_all: {
    title: " ML formal & Informal",
    apiEndpoint: "/newmedialog",
    idKey: "MLUniqueID",
    detailsType: "medialog",
    sortBy: "EventCode,FootageSrNo,LogSerialNo",
    sortDirection: "asc",
    columns: [
       { key: "Yr", label: "Year", sortable: true, editable: true },
      {
        key: "EventDisplay",
        label: "Event Name - EventCode",
        sortable: true,
        editable: true,
        render: (_v: any, row: any) => {
          const en = row.EventName || row.EventName || "";
          const ec = row.EventCode || row.fkEventCode || "";
          return `${en}${en && ec ? " - " : ""}${ec}`;
        },
      },
        { key: "EventCode", label: "Event Code", sortable: true, editable: true },
      { key: "fkDigitalRecordingCode", label: "DR Code", sortable: true, editable: true },
      { key: "ContentFrom", label: "Content From", sortable: true, editable: true },
      { key: "ContentTo", label: "Content To", sortable: true, editable: true },
      {
  key: "DetailSub",
  label: "Detail - SubDetail",
  sortable: true,
  editable: true,
  render: (v: any, row: any) => {
    // If v exists (it will be the edited string from pendingChanges), show it
    if (v) return v; 
    
    // Otherwise calculate from parts
    const d = row.Detail || "";
    const s = row.SubDetail || "";
    return `${d}${d && s ? " - " : ""}${s}`;
  },
},
      // Topic / Number / Granth / language / durations / categories
      { key: "Topic", label: "Topic", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Number", label: "Number", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkGranth", label: "Granth", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "EditingStatus", label: "Editing Status", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "FootageType", label: "Footage Type", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkOccasion", label: "Occasion", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Segment Category", label: "Segment Category", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "CounterFrom", label: "Counter From", sortable: true, editable: true },
      { key: "CounterTo", label: "Counter To", sortable: true, editable: true },
      { key: "SubDuration", label: "Sub Duration", sortable: true, editable: true },
      { key: "Language", label: "Language", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "SpeakerSinger", label: "Speaker / Singer", sortable: true, editable: true },
      { key: "fkOrganization", label: "Organization", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Designation", label: "Designation", sortable: true, editable: true },
      { key: "fkCountry", label: "Country", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkState", label: "State", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkCity", label: "City", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Venue", label: "Venue", sortable: true, editable: true },
      { key: "MLUniqueID", label: "MLUniqueID", sortable: true, editable: true },
      { key: "FootageSrNo", label: "FootageSrNo", sortable: true, editable: true },
      { key: "LogSerialNo", label: "LogSerialNo", sortable: true, editable: true },
      { key: "IsAudioRecorded", label: "IsAudioRecorded", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "AudioMP3Distribution", label: "AudioMP3Distribution", sortable: true, editable: true },
      { key: "AudioWAVDistribution", label: "AudioWAVDistribution", sortable: true, editable: true },
      { key: "AudioMP3DRCode", label: "AudioMP3DRCode", sortable: true, editable: true },
      { key: "AudioWAVDRCode", label: "AudioWAVDRCode", sortable: true, editable: true },
      { key: "FullWAVDRCode", label: "FullWAVDRCode", sortable: true, editable: true },
      { key: "Remarks", label: "Remarks", sortable: true, editable: true },
      { key: "IsStartPage", label: "IsStartPage", sortable: true, editable: true },
      { key: "EndPage", label: "EndPage", sortable: true, editable: true },
      { key: "IsInformal", label: "IsInformal", sortable: true, editable: true },
      { key: "IsPPGNotPresent", label: "IsPPGNotPresent", sortable: true, editable: true },
      { key: "Guidance", label: "Guidance", sortable: true, editable: true },
      { key: "DiskMasterDuration", label: "DiskMasterDuration", sortable: true, editable: true },
      { key: "EventRefRemarksCounters", label: "EventRefRemarksCounters", sortable: true, editable: true },
      { key: "EventRefMLID", label: "EventRefMLID", sortable: true, editable: true },
      {
        key: "ContentFromDetailCity",
        label: "Content - Detail - City",
        sortable: true,
        editable: false,
        render: (_v: any, row: any) => {
          if (row.ContentFromDetailCity) return row.ContentFromDetailCity;
          if (!row.EventRefMLID) return "";
          const parts = [row.ContentFrom, row.Detail, row.fkCity].filter(Boolean);
          return parts.join(" - ");
        },
      },
      { key: "EventRefMLID2", label: "EventRefMLID2", sortable: true, editable: true },
      { key: "DubbedLanguage", label: "DubbedLanguage", sortable: true, editable: true },
      { key: "DubbingArtist", label: "DubbingArtist", sortable: true, editable: true },
      { key: "HasSubtitle", label: "HasSubtitle", sortable: true, editable: true },
      { key: "SubTitlesLanguage", label: "SubTitlesLanguage", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "EditingDeptRemarks", label: "EditingDeptRemarks", sortable: true, editable: true },
      { key: "EditingType", label: "EditingType", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "BhajanType", label: "BhajanType", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "IsDubbed", label: "IsDubbed", sortable: true, editable: true },
      { key: "NumberSource", label: "NumberSource", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "TopicSource", label: "TopicSource", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true, editable: false },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true, editable: false },
      { key: "Synopsis", label: "Synopsis", sortable: true, editable: true },
      { key: "LocationWithinAshram", label: "LocationWithinAshram", sortable: true, editable: true },
      { key: "Keywords", label: "Keywords", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Grading", label: "Grading", sortable: true, editable: true },
      { key: "Segment Duration", label: "Segment Duration", sortable: true, editable: true },
      { key: "TopicGivenBy", label: "TopicGivenBy", sortable: true, editable: true },
      { key: "RecordingName", label: "Recording Name", sortable: true, editable: true },
      { key: "Masterquality", label: "DR Master Quality", sortable: true, render: categoryTagRenderer, editable: true },
       { key: "DistributionDriveLink", label: "DistributionDriveLink", sortable: true, editable: true },
       { key: "ProductionBucket", label: "Production Bucket", sortable: true, render: categoryTagRenderer, editable: true },
       { key: "SatsangStart", label: "Satsang Start ", sortable: true, editable: true },
        { key: "SatsangEnd", label: "Satsang End ", sortable: true, editable: true },
        {key:"VideoDistribution", label:"Video Distribution", sortable:true, editable:true},
        {key:"TotalDuration", label:"Total Duration", sortable:true, editable:true},
        {key:"SeriesName", label:"Series Name", sortable:true, editable:true},
        {key:"SubDetail", label:"Sub Detail", sortable:true, editable:true},
        {key:"Detail", label:"Detail", sortable:true, editable:true},
    ],
  },
  medialog_formal: {
    title: "Formal View",
    apiEndpoint: "/newmedialog/formal", 
    idKey: "MLUniqueID",
    detailsType: "medialog",
    columns: [
      { key: "Yr", label: "Year", sortable: true, editable: true },
      {
        key: "EventDisplay",
        label: "Event Name - EventCode",
        sortable: true,
        editable: true,
        render: (_v: any, row: any) => {
          const en = row.EventName || row.EventName || "";
          const ec = row.EventCode || row.fkEventCode || "";
          return `${en}${en && ec ? " - " : ""}${ec}`;
        },
      },
      { key: "fkDigitalRecordingCode", label: "DR Code", sortable: true, editable: true },
      { key: "ContentFrom", label: "Content From", sortable: true, editable: true },
      { key: "ContentTo", label: "Content To", sortable: true, editable: true },
     {
  key: "DetailSub",
  label: "Detail - SubDetail",
  sortable: true,
  editable: true,
  render: (v: any, row: any) => {
    // If v exists (it will be the edited string from pendingChanges), show it
    if (v) return v; 
    
    // Otherwise calculate from parts
    const d = row.Detail || "";
    const s = row.SubDetail || "";
    return `${d}${d && s ? " - " : ""}${s}`;
  },
},
      // Topic / Number / Granth / language / durations / categories
      { key: "Topic", label: "Topic", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Number", label: "Number", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkGranth", label: "Granth", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "EditingStatus", label: "Editing Status", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "FootageType", label: "Footage Type", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkOccasion", label: "Occasion", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Segment Category", label: "Segment Category", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "CounterFrom", label: "Counter From", sortable: true, editable: true },
      { key: "CounterTo", label: "Counter To", sortable: true, editable: true },
      { key: "SubDuration", label: "Sub Duration", sortable: true, editable: true },
      { key: "Language", label: "Language", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "SpeakerSinger", label: "Speaker / Singer", sortable: true, editable: true },
      { key: "fkOrganization", label: "Organization", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Designation", label: "Designation", sortable: true, editable: true },
      { key: "fkCountry", label: "Country", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkState", label: "State", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkCity", label: "City", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Venue", label: "Venue", sortable: true, editable: true },
      { key: "MLUniqueID", label: "MLUniqueID", sortable: true, editable: true },
      { key: "FootageSrNo", label: "FootageSrNo", sortable: true, editable: true },
      { key: "LogSerialNo", label: "LogSerialNo", sortable: true, editable: true },
      { key: "IsAudioRecorded", label: "IsAudioRecorded", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "AudioMP3Distribution", label: "AudioMP3Distribution", sortable: true, editable: true },
      { key: "AudioWAVDistribution", label: "AudioWAVDistribution", sortable: true, editable: true },
      { key: "AudioMP3DRCode", label: "AudioMP3DRCode", sortable: true, editable: true },
      { key: "AudioWAVDRCode", label: "AudioWAVDRCode", sortable: true, editable: true },
      { key: "FullWAVDRCode", label: "FullWAVDRCode", sortable: true, editable: true },
      { key: "Remarks", label: "Remarks", sortable: true, editable: true },
      { key: "IsStartPage", label: "IsStartPage", sortable: true, editable: true },
      { key: "EndPage", label: "EndPage", sortable: true, editable: true },
      { key: "IsInformal", label: "IsInformal", sortable: true, editable: true },
      { key: "IsPPGNotPresent", label: "IsPPGNotPresent", sortable: true, editable: true },
      { key: "Guidance", label: "Guidance", sortable: true, editable: true },
      { key: "DiskMasterDuration", label: "DiskMasterDuration", sortable: true, editable: true },
      { key: "EventRefRemarksCounters", label: "EventRefRemarksCounters", sortable: true, editable: true },
      { key: "EventRefMLID", label: "EventRefMLID", sortable: true, editable: true },
      {
        key: "ContentFromDetailCity",
        label: "Content - Detail - City",
        sortable: true,
        editable: false,
        render: (_v: any, row: any) => {
          if (row.ContentFromDetailCity) return row.ContentFromDetailCity;
          if (!row.EventRefMLID) return "";
          const parts = [row.ContentFrom, row.Detail, row.fkCity].filter(Boolean);
          return parts.join(" - ");
        },
      },
      { key: "EventRefMLID2", label: "EventRefMLID2", sortable: true, editable: true },
      { key: "DubbedLanguage", label: "DubbedLanguage", sortable: true, editable: true },
      { key: "DubbingArtist", label: "DubbingArtist", sortable: true, editable: true },
      { key: "HasSubtitle", label: "HasSubtitle", sortable: true, editable: true },
      { key: "SubTitlesLanguage", label: "SubTitlesLanguage", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "EditingDeptRemarks", label: "EditingDeptRemarks", sortable: true, editable: true },
      { key: "EditingType", label: "EditingType", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "BhajanType", label: "BhajanType", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "IsDubbed", label: "IsDubbed", sortable: true, editable: true },
      { key: "NumberSource", label: "NumberSource", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "TopicSource", label: "TopicSource", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true, editable: false },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true, editable: false },
      { key: "Synopsis", label: "Synopsis", sortable: true, editable: true },
      { key: "LocationWithinAshram", label: "LocationWithinAshram", sortable: true, editable: true },
      { key: "Keywords", label: "Keywords", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Grading", label: "Grading", sortable: true, editable: true },
      { key: "Segment Duration", label: "Segment Duration", sortable: true, editable: true },
      { key: "TopicGivenBy", label: "TopicGivenBy", sortable: true, editable: true },
      { key: "RecordingName", label: "Recording Name", sortable: true, editable: true },
      { key: "Masterquality", label: "DR Master Quality", sortable: true, render: categoryTagRenderer, editable: true },
       { key: "DistributionDriveLink", label: "DistributionDriveLink", sortable: true, editable: true },
       { key: "ProductionBucket", label: "Production Bucket", sortable: true, render: categoryTagRenderer, editable: true },
    ],
  },
  medialog_pending_gsheet: {
    title: "ML-Formal (Pending to be pushed to DB)",
    apiEndpoint: "/google-sheet/ml-formal-pending",
    idKey: "mlUniqueID ", 
    detailsType: "medialog", 
    disableRowClick: true,
    keyMap: {
      "Footage Sr. No.": "footageSrNo",
      "Log Sr.No": "logSrNo",
      "Event Code": "eventCode",
      "Digital Media Code": "digitalMediaCode",
      "ML Unique ID": "mlUniqueID",
      "Content Date from (dd.mm.yyyy)": "contentDateFrom",
      "Content Date to(dd.mm.yyyy)": "contentDateTo",
      "Time of Day": "timeOfDay",
      "Occasion": "occasion",
      "Editing Status": "editingStatus",
      "Footage Type": "footageType",
      "Video Distribution": "videoDistribution",
      "Content Details": "contentDetails",
      "Content Sub Details": "contentSubDetails",
      "Segment Category": "segmentCategory",
      "Segment Duration": "segmentDuration",
      "Counter from": "counterFrom",
      "Counter to": "counterTo",
      "Sub Duration": "subDuration",
      "Total Duration": "totalDuration",
      "Content Language": "contentLanguage",
      "Content Speaker/Singer": "contentSpeakerSinger",
      "Saints/Speaker's Organization": "saintsSpeakersOrganization",
      "Speakers/Dignitary Designation/Profession": "speakersDignitaryDesignationProfession",
      "Content Country": "contentCountry",
      "Content State/Province": "contentStateProvince",
      "Content City/Town": "contentCityTown",
      "Content Location": "contentLocation",
      "Location within Ashram": "locationWithinAshram",
      "Low Res DR code": "lowResDRCode",
      "Low Res MLID": "lowResMLID",
      "Low Res Subtitle": "lowResSubtitle",
      "Low Res IsStartPage": "lowResIsStartPage",
      "Low Res Remarks": "lowResRemarks",
      "Low Res Counter From": "lowResCounterFrom",
      "Low Res Counter To": "lowResCounterTo",
      "Low Res Total Duration": "lowResTotalDuration",
      "Granth Name": "granthName",
      "Number (Patrank/Adhyay/Prakaran/Padd/Shlok)": "numberPatrank",
      "Topic": "topic",
      "Topic Given By": "topicGivenBy",
      "Synopsis": "synopsis",
      "Keywords": "keywords",
      "Series Name": "seriesName",
      "Satsang START (3 words)": "satsangStart",
      "Satsang End (3 words)": "satsangEnd",
      "Audio MP3 Distribution": "audioMP3Distribution",
      "Audio WAV Distribution": "audioWAVDistribution",
      "Audio MP3 DR Code": "audioMP3DRCode",
      "Audio WAV DR Code": "audioWAVDRCode",
      "Audio Full WAV DR Code": "audioFullWAVDRCode",
      "Remarks": "remarks",
      "Start page": "startPage",
      "End Page": "endPage",
      "Footage (Mention if VERY PRIVATE)": "footageVeryPrivate",
      "Mention ONLY if Bapa NOT present": "bapaNotPresent",
      "Guidance Received from PPG/Hierarchy": "guidanceFromPPG",
      "App/Distribution Duration": "appDistributionDuration",
      "Event Reference - Remarks/Counters": "eventRefRemarks",
      "Event Reference 1 - ML Unique ID": "eventRef1MLID",
      "Event Reference 2 - ML Unique ID": "eventRef2MLID",
      "Dubbed Language": "dubbedLanguage",
      "Dubbing Artist": "dubbingArtist",
      "Sub -Titles": "subTitles",
      "Sub Titles Language": "subTitlesLanguage",
      "Editing Type (Audio)": "editingTypeAudio",
      "Bhajan Type/Theme": "bhajanTypeTheme",
      "Grading": "grading"
    },
    columns: [
      { key: "footageSrNo", label: "Footage Sr. No.", sortable: true, editable: true },
      { key: "logSrNo", label: "Log Sr.No", sortable: true, editable: true },
      { key: "eventCode", label: "Event Code", sortable: true, editable: true },
      { key: "digitalMediaCode", label: "Digital Media Code", sortable: true, editable: true },
      { key: "mlUniqueID", label: "ML Unique ID", sortable: true, editable: true },
      { key: "contentDateFrom", label: "Content Date from", sortable: true, editable: true },
      { key: "contentDateTo", label: "Content Date to", sortable: true, editable: true },
      { key: "timeOfDay", label: "Time of Day", sortable: true, editable: true, render: categoryTagRenderer },
      { key: "occasion", label: "Occasion", sortable: true, editable: true, render: categoryTagRenderer },
      { key: "editingStatus", label: "Editing Status", sortable: true, editable: true, render: categoryTagRenderer },
      { key: "footageType", label: "Footage Type", sortable: true, editable: true, render: categoryTagRenderer },
      { key: "videoDistribution", label: "Video Distribution", sortable: true, editable: true },
      { key: "contentDetails", label: "Content Details", sortable: true, editable: true },
      { key: "contentSubDetails", label: "Content Sub Details", sortable: true, editable: true },
      { key: "segmentCategory", label: "Segment Category", sortable: true, editable: true, render: categoryTagRenderer },
      { key: "segmentDuration", label: "Segment Duration", sortable: true, editable: true },
      { key: "counterFrom", label: "Counter from", sortable: true, editable: true },
      { key: "counterTo", label: "Counter to", sortable: true, editable: true },
      { key: "subDuration", label: "Sub Duration", sortable: true, editable: true },
      { key: "totalDuration", label: "Total Duration", sortable: true, editable: true },
      { key: "contentLanguage", label: "Content Language", sortable: true, editable: true, render: categoryTagRenderer },
      { key: "contentSpeakerSinger", label: "Content Speaker/Singer", sortable: true, editable: true },
      { key: "saintsSpeakersOrganization", label: "Saints/Speaker's Organization", sortable: true, editable: true },
      { key: "speakersDignitaryDesignationProfession", label: "Speakers/Dignitary Designation/Profession", sortable: true, editable: true },
      { key: "contentCountry", label: "Content Country", sortable: true, editable: true, render: categoryTagRenderer },
      { key: "contentStateProvince", label: "Content State/Province", sortable: true, editable: true, render: categoryTagRenderer },
      { key: "contentCityTown", label: "Content City/Town", sortable: true, editable: true, render: categoryTagRenderer },
      { key: "contentLocation", label: "Content Location", sortable: true, editable: true },
      { key: "locationWithinAshram", label: "Location within Ashram", sortable: true, editable: true },
      { key: "lowResDRCode", label: "Low Res DR code", sortable: true, editable: true },
      { key: "lowResMLID", label: "Low Res MLID", sortable: true, editable: true },
      { key: "lowResSubtitle", label: "Low Res Subtitle", sortable: true, editable: true },
      { key: "lowResIsStartPage", label: "Low Res IsStartPage", sortable: true, editable: true },
      { key: "lowResRemarks", label: "Low Res Remarks", sortable: true, editable: true },
      { key: "lowResCounterFrom", label: "Low Res Counter From", sortable: true, editable: true },
      { key: "lowResCounterTo", label: "Low Res Counter To", sortable: true, editable: true },
      { key: "lowResTotalDuration", label: "Low Res Total Duration", sortable: true, editable: true },
      { key: "granthName", label: "Granth Name", sortable: true, editable: true, render: categoryTagRenderer },
      { key: "numberPatrank", label: "Number (Patrank/Adhyay/...)", sortable: true, editable: true },
      { key: "topic", label: "Topic", sortable: true, editable: true, render: categoryTagRenderer },
      { key: "topicGivenBy", label: "Topic Given By", sortable: true, editable: true },
      { key: "synopsis", label: "Synopsis", sortable: true, editable: true },
      { key: "keywords", label: "Keywords", sortable: true, editable: true, render: categoryTagRenderer },
      { key: "seriesName", label: "Series Name", sortable: true, editable: true },
      { key: "satsangStart", label: "Satsang START (3 words)", sortable: true, editable: true },
      { key: "satsangEnd", label: "Satsang End (3 words)", sortable: true, editable: true },
      { key: "audioMP3Distribution", label: "Audio MP3 Distribution", sortable: true, editable: true },
      { key: "audioWAVDistribution", label: "Audio WAV Distribution", sortable: true, editable: true },
      { key: "audioMP3DRCode", label: "Audio MP3 DR Code", sortable: true, editable: true },
      { key: "audioWAVDRCode", label: "Audio WAV DR Code", sortable: true, editable: true },
      { key: "audioFullWAVDRCode", label: "Audio Full WAV DR Code", sortable: true, editable: true },
      { key: "remarks", label: "Remarks", sortable: true, editable: true },
      { key: "startPage", label: "Start page", sortable: true, editable: true },
      { key: "endPage", label: "End Page", sortable: true, editable: true },
      { key: "footageVeryPrivate", label: "Footage (VERY PRIVATE)", sortable: true, editable: true },
      { key: "bapaNotPresent", label: "Mention ONLY if Bapa NOT present", sortable: true, editable: true },
      { key: "guidanceFromPPG", label: "Guidance Received from PPG/Hierarchy", sortable: true, editable: true },
      { key: "appDistributionDuration", label: "App/Distribution Duration", sortable: true, editable: true },
      { key: "eventRefRemarks", label: "Event Reference - Remarks/Counters", sortable: true, editable: true },
      { key: "eventRef1MLID", label: "Event Reference 1 - ML Unique ID", sortable: true, editable: true },
      { key: "eventRef2MLID", label: "Event Reference 2 - ML Unique ID", sortable: true, editable: true },
      { key: "dubbedLanguage", label: "Dubbed Language", sortable: true, editable: true, render: categoryTagRenderer },
      { key: "dubbingArtist", label: "Dubbing Artist", sortable: true, editable: true },
      { key: "subTitles", label: "Sub -Titles", sortable: true, editable: true },
      { key: "subTitlesLanguage", label: "Sub Titles Language", sortable: true, editable: true, render: categoryTagRenderer },
      { key: "editingTypeAudio", label: "Editing Type (Audio)", sortable: true, editable: true, render: categoryTagRenderer },
      { key: "bhajanTypeTheme", label: "Bhajan Type/Theme", sortable: true, editable: true, render: categoryTagRenderer },
      { key: "grading", label: "Grading", sortable: true, editable: true },
    ],
  },
  medialog_all_except_satsang: {
    title: "All Except Satsang",
    apiEndpoint: "/newmedialog/all-except-satsang",
    idKey: "MLUniqueID",
    detailsType: "medialog",
    columns: [
      { key: "Yr", label: "Year", sortable: true, editable: true },
      {
        key: "EventDisplay",
        label: "Event Name - EventCode",
        sortable: true,
        editable: true,
        render: (_v: any, row: any) => {
          const en = row.EventName || row.EventName || "";
          const ec = row.EventCode || row.fkEventCode || "";
          return `${en}${en && ec ? " - " : ""}${ec}`;
        },
      },
      { key: "ContentFrom", label: "Content From", sortable: true, editable: true },
      { key: "ContentTo", label: "Content To", sortable: true, editable: true },
      { key: "fkDigitalRecordingCode", label: "DR Code", sortable: true, editable: true },
      {
  key: "DetailSub",
  label: "Detail - SubDetail",
  sortable: true,
  editable: true,
  render: (v: any, row: any) => {
    // If v exists (it will be the edited string from pendingChanges), show it
    if (v) return v; 
    
    // Otherwise calculate from parts
    const d = row.Detail || "";
    const s = row.SubDetail || "";
    return `${d}${d && s ? " - " : ""}${s}`;
  },
},
       
      { key: "EditingStatus", label: "Editing Status", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "FootageType", label: "Footage Type", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkOccasion", label: "Occasion", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Segment Category", label: "Segment Category", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "CounterFrom", label: "Counter From", sortable: true, editable: true },
      { key: "CounterTo", label: "Counter To", sortable: true, editable: true },
      { key: "SubDuration", label: "Sub Duration", sortable: true, editable: true },
      {key: "TotalDuration", label: "Total Duration", sortable: true, editable: true },
      { key: "Language", label: "Language", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "SpeakerSinger", label: "Speaker / Singer", sortable: true, editable: true },
      { key: "fkOrganization", label: "Organization", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Designation", label: "Designation", sortable: true, editable: true },
      { key: "fkCountry", label: "Country", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkState", label: "State", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkCity", label: "City", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Venue", label: "Venue", sortable: true, editable: true },
      { key: "MLUniqueID", label: "MLUniqueID", sortable: true, editable: true },
      { key: "FootageSrNo", label: "FootageSrNo", sortable: true, editable: true },
      { key: "LogSerialNo", label: "LogSerialNo", sortable: true, editable: true },
      { key: "IsAudioRecorded", label: "IsAudioRecorded", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "AudioMP3Distribution", label: "AudioMP3Distribution", sortable: true, editable: true },
      { key: "AudioWAVDistribution", label: "AudioWAVDistribution", sortable: true, editable: true },
      { key: "AudioMP3DRCode", label: "AudioMP3DRCode", sortable: true, editable: true },
      { key: "AudioWAVDRCode", label: "AudioWAVDRCode", sortable: true, editable: true },
      { key: "FullWAVDRCode", label: "FullWAVDRCode", sortable: true, editable: true },
      { key: "Remarks", label: "Remarks", sortable: true, editable: true },
      { key: "IsStartPage", label: "IsStartPage", sortable: true, editable: true },
      { key: "EndPage", label: "EndPage", sortable: true, editable: true },
      { key: "IsInformal", label: "IsInformal", sortable: true, editable: true },
      { key: "IsPPGNotPresent", label: "IsPPGNotPresent", sortable: true, editable: true },
      { key: "Guidance", label: "Guidance", sortable: true, editable: true },
      { key: "DiskMasterDuration", label: "DiskMasterDuration", sortable: true, editable: true },
      { key: "EventRefRemarksCounters", label: "EventRefRemarksCounters", sortable: true, editable: true },
      { key: "EventRefMLID", label: "EventRefMLID", sortable: true, editable: true },
      {
        key: "ContentFromDetailCity",
        label: "Content - Detail - City",
        sortable: true,
        editable: false,
        render: (_v: any, row: any) => {
          if (row.ContentFromDetailCity) return row.ContentFromDetailCity;
          if (!row.EventRefMLID) return "";
          const parts = [row.ContentFrom, row.Detail, row.fkCity].filter(Boolean);
          return parts.join(" - ");
        },
      },
      { key: "EventRefMLID2", label: "EventRefMLID2", sortable: true, editable: true },
      { key: "DubbedLanguage", label: "DubbedLanguage", sortable: true, editable: true },
      { key: "DubbingArtist", label: "DubbingArtist", sortable: true, editable: true },
      { key: "HasSubtitle", label: "HasSubtitle", sortable: true, editable: true },
      { key: "SubTitlesLanguage", label: "SubTitlesLanguage", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "EditingDeptRemarks", label: "EditingDeptRemarks", sortable: true, editable: true },
      { key: "EditingType", label: "EditingType", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "BhajanType", label: "BhajanType", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "IsDubbed", label: "IsDubbed", sortable: true, editable: true },
      { key: "NumberSource", label: "NumberSource", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "TopicSource", label: "TopicSource", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true, editable: false },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true, editable: false },
      { key: "Synopsis", label: "Synopsis", sortable: true, editable: true },
      { key: "LocationWithinAshram", label: "LocationWithinAshram", sortable: true, editable: true },
      { key: "Keywords", label: "Keywords", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Grading", label: "Grading", sortable: true, editable: true },
      { key: "Segment Duration", label: "Segment Duration", sortable: true, editable: true },
      { key: "TopicGivenBy", label: "TopicGivenBy", sortable: true, editable: true },
      { key: "RecordingName", label: "Recording Name", sortable: true, editable: true },
      { key: "Masterquality", label: "DR Master Quality", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "DistributionDriveLink", label: "DistributionDriveLink", sortable: true, editable: true },
       { key: "ProductionBucket", label: "Production Bucket", sortable: true, render: categoryTagRenderer, editable: true },
       {key:"TimeOfDay", label:"Time Of Day", sortable:true, editable:true, render: categoryTagRenderer},
       {key:"VideoDistribution", label:"Video Distribution", sortable:true, editable:true, render: categoryTagRenderer},
       {key:"fkGranth", label:"Granth", sortable:true, editable:true, render: categoryTagRenderer},
       {key:"Topic", label:"Topic", sortable:true, editable:true, render: categoryTagRenderer},
       {key:"Number", label:"Number", sortable:true, editable:true, render: categoryTagRenderer},
     
       {key:"SeriesName", label:"Series Name", sortable:true, editable:true },
       {key:"SatsangStart", label:"Satsang Start", sortable:true, editable:true },
       {key:"SatsangEnd", label:"Satsang End", sortable:true, editable:true },
       {key:"LockedBy", label:"Locked By", sortable:true, editable:false },
       {key:"LockStatus", label:"Lock Status", sortable:true, editable:false, render: categoryTagRenderer },
    ],
  },

    medialog_satsang_extracted_clips: {
    title: "Satsang Extracted Clips",
    apiEndpoint: "/newmedialog/satsang-extracted-clips",
    idKey: "MLUniqueID",
    detailsType: "medialog",
    columns: [
     { key: "Yr", label: "Year", sortable: true, editable: true },
     {key:"MLUniqueID", label:"MLUniqueID", sortable:true, editable:true},
      {key:"FootageSrNo", label:"FootageSrNo", sortable:true, editable:true},
      {key:"LogSerialNo", label:"LogSerialNo", sortable:true, editable:true},
      {key:"fkDigitalRecordingCode", label:"DR Code", sortable:true, editable:true},
      {key:"ContentFrom", label:"Content From", sortable:true, editable:true},
      {key:"ContentTo", label:"Content To", sortable:true, editable:true},
      {key:"CounterFrom", label:"Counter From", sortable:true, editable:true},
      {key:"CounterTo", label:"Counter To", sortable:true, editable:true},
       {key:"TotalDuration", label:"Total Duration", sortable:true, editable:true},
       {key:"fkOccasion", label:"Occasion", sortable:true, editable:true, render: categoryTagRenderer},
        {key:"EditingStatus", label:"Editing Status", sortable:true, editable:true, render: categoryTagRenderer},
        {key:"FootageType", label:"Footage Type", sortable:true, editable:true, render: categoryTagRenderer},
          {key:"VideoDistribution", label:"Video Distribution", sortable:true, editable:true, render: categoryTagRenderer},
        {key:"TimeOfDay", label:"Time Of Day", sortable:true, editable:true, render: categoryTagRenderer},
        {key:"fkGranth", label:"Granth", sortable:true, editable:true, render: categoryTagRenderer},
          {key:"Number", label:"Number", sortable:true, editable:true, render: categoryTagRenderer},
            {key:"SeriesName", label:"Series Name", sortable:true, editable:true },
        {key:"Topic", label:"Topic", sortable:true, editable:true, render: categoryTagRenderer},
        {key:"SpeakerSinger", label:"Speaker / Singer", sortable:true, editable:true },
          {key:"fkOrganization", label:"Organization", sortable:true, editable:true, render: categoryTagRenderer},
        {key:"Designation", label:"Designation", sortable:true, editable:true },
          {key:"fkCountry", label:"Country", sortable:true, editable:true, render: categoryTagRenderer},
        {key:"fkState", label:"State", sortable:true, editable:true, render: categoryTagRenderer},
          {key:"fkCity", label:"City", sortable:true, editable:true, render: categoryTagRenderer},
        {key:"Venue", label:"Venue", sortable:true, editable:true},
        {key:"fkGranth", label:"Granth", sortable:true, editable:true, render: categoryTagRenderer},
        {key:"Topic", label:"Topic", sortable:true, editable:true, render: categoryTagRenderer},
        {key:"Number", label:"Number", sortable:true, editable:true, render: categoryTagRenderer},
        {key:"SeriesName", label:"Series Name", sortable:true, editable:true },
          {key:"SatsangStart", label:"Satsang Start", sortable:true, editable:true },
        {key:"SatsangEnd", label:"Satsang End", sortable:true, editable:true }, 
        {key:"LockedBy", label:"Locked By", sortable:true, editable:false },
        {key:"LockStatus", label:"Lock Status", sortable:true, editable:false, render: categoryTagRenderer },
        {key:"IsAudioRecorded", label:"IsAudioRecorded", sortable:true, render: categoryTagRenderer, editable:true},
      { key: "AudioMP3Distribution", label: "AudioMP3Distribution", sortable: true, editable: true },
      { key: "AudioWAVDistribution", label: "AudioWAVDistribution", sortable: true, editable: true },
      { key: "AudioMP3DRCode", label: "AudioMP3DRCode", sortable: true, editable: true },
      { key: "AudioWAVDRCode", label: "AudioWAVDRCode", sortable: true, editable: true },
      { key: "FullWAVDRCode", label: "FullWAVDRCode", sortable: true, editable: true },
{key:"Guidance", label:"Guidance", sortable:true, editable:true},
      { key: "DiskMasterDuration", label: "DiskMasterDuration", sortable: true, editable: true },
      { key: "EventRefRemarksCounters", label: "EventRefRemarksCounters", sortable: true, editable: true },
      { key: "EventRefMLID", label: "EventRefMLID", sortable: true, editable: true },
      {key:"EventRefMLID2", label:"EventRefMLID2", sortable:true, editable:true},
        { key: "DubbedLanguage", label: "DubbedLanguage", sortable: true, editable: true, render: categoryTagRenderer },
      { key: "DubbingArtist", label: "DubbingArtist", sortable: true, editable: true },
      { key: "HasSubtitle", label: "HasSubtitle", sortable: true, editable: true },
      { key: "SubTitlesLanguage", label: "SubTitlesLanguage", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "EditingDeptRemarks", label: "EditingDeptRemarks", sortable: true, editable: true },
      { key: "EditingType", label: "EditingType", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "BhajanType", label: "BhajanType", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "IsDubbed", label: "IsDubbed", sortable: true, editable: true },
      { key: "NumberSource", label: "NumberSource", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "TopicSource", label: "TopicSource", sortable: true, render: categoryTagRenderer, editable: true },
       { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true, editable: false },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true, editable: false },
      // Requested primary columns
      { key: "ContentFrom", label: "Content From", sortable: true, editable: true },
      {
  key: "DetailSub",
  label: "Detail - SubDetail",
  sortable: true,
  editable: true,
  render: (v: any, row: any) => {
    // If v exists (it will be the edited string from pendingChanges), show it
    if (v) return v; 
    
    // Otherwise calculate from parts
    const d = row.Detail || "";
    const s = row.SubDetail || "";
    return `${d}${d && s ? " - " : ""}${s}`;
  },
},
      {key:"IsStartPage", label:"IsStartPage", sortable:true, editable:true},
      {key:"IsEndPage", label:"IsEndPage", sortable:true, editable:true},
      {key:"IsInformal", label:"IsInformal", sortable:true, editable:true},
      {key:"IsPPGNotPresent", label:"IsPPGNotPresent", sortable:true, editable:true},
      { key: "Segment Category", label: "Segment Category", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "TopicSource", label: "Topic", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "SubDuration", label: "Duration", sortable: true, editable: true },
      { key: "Language", label: "Language", sortable: true, render: categoryTagRenderer, editable: true },
 
      // Subtitle fields
      { key: "HasSubtitle", label: "Has Subtitle", sortable: true, editable: true },
      { key: "SubTitlesLanguage", label: "Subtitle Language", sortable: true, render: categoryTagRenderer, editable: true },

      // Text/meta
      { key: "Synopsis", label: "Synopsis", sortable: true, editable: true },
      {key:"LocationWithinAshram", label:"LocationWithinAshram", sortable:true, editable:true},
      { key: "Keywords", label: "Keywords", sortable: true, render: categoryTagRenderer, editable: true },
        { key: "Grading", label: "Grading", sortable: true, editable: true },
        {key:"SegmentDuration", label:"Segment Duration", sortable:true, editable:true},
        {key:"TopicGivenBy", label:"TopicGivenBy", sortable:true, editable:true},

      // Satsang start / end words
      { key: "SatsangStart", label: "Satsang Start Words", sortable: true, editable: true },
      { key: "SatsangEnd", label: "Satsang End Words", sortable: true, editable: true },

      // Audio codes / master quality / DR filename
     
     

      // Location: City (requested)
     
      // Keep identifiers / minimal extras
        {
  key: "ContentFromDetailCity",
  label: "Content - Detail - City",
  sortable: true,
  editable: false,
  render: (_v: any, row: any) => {
    // Use backend-computed field if available
    if (row.ContentFromDetailCity) {
      return row.ContentFromDetailCity;
    }

    // Prevent fallback when EventRefMLID is empty
    if (!row.EventRefMLID) {
      return ""; // or return null;
    }

    // Fallback: build value manually if needed
    const parts = [row.ContentFrom, row.Detail, row.fkCity].filter(Boolean);
    return parts.join(" - ");
  },
}
,
     
     { key: "Remarks", label: "Remarks", sortable: true, editable: true },
     { key: "DistributionDriveLink", label: "DistributionDriveLink", sortable: true, editable: true },
      { key: "ProductionBucket", label: "Production Bucket", sortable: true, render: categoryTagRenderer, editable: true },
   
    ],
  },

   medialog_satsang_category: {
    title: " Satsang Category",
    apiEndpoint: "/newmedialog/satsang-category",
    idKey: "MLUniqueID",
    detailsType: "medialog",
    columns: [
      { key: "Yr", label: "Year", sortable: true, editable: true },
      { key: "MLUniqueID", label: "MLUniqueID", sortable: true, editable: true },
      {key: "FootageSrNo", label: "FootageSrNo", sortable: true, editable: true },
      {key: "LogSerialNo", label: "LogSerialNo", sortable: true, editable: true },
      {
        key: "EventName - EventCode",
        label: "Event Name - EventCode",
        sortable: true,
        editable: true,
        render: (_v: any, row: any) => {
          const en = row.EventName || row.EventRefName || "";
          const ec = row.EventCode || row.fkEventCode || "";
          return `${en}${en && ec ? " - " : ""}${ec}`;
        },
      },
      { key: "fkDigitalRecordingCode", label: "DR Code", sortable: true, editable: true },

      // Content timing + details
      { key: "ContentFrom", label: "Content From", sortable: true, editable: true },
      { key: "ContentTo", label: "Content To", sortable: true, editable: true },
      {
  key: "DetailSub",
  label: "Detail - SubDetail",
  sortable: true,
  editable: true,
  render: (v: any, row: any) => {
    // If v exists (it will be the edited string from pendingChanges), show it
    if (v) return v; 
    
    // Otherwise calculate from parts
    const d = row.Detail || "";
    const s = row.SubDetail || "";
    return `${d}${d && s ? " - " : ""}${s}`;
  },
},
      {key:"TimeOfDay", label:"Time Of Day", sortable:true, editable:true, render: categoryTagRenderer},
      {key:"EditingStatus", label:"Editing Status", sortable:true, editable:true, render: categoryTagRenderer},
      {key:"VideoDistribution", label:"Video Distribution", sortable:true, editable:true, render: categoryTagRenderer},
      {key:"CounterFrom", label:"Counter From", sortable:true, editable:true},
      {key:"CounterTo", label:"Counter To", sortable:true, editable:true},
       {key:"TotalDuration", label:"Total Duration", sortable:true, editable:true},
      {key:"SpeakerSinger", label:"Speaker / Singer", sortable:true, editable:true},
      {key:"fkOrganization", label:"Organization", sortable:true, editable:true, render: categoryTagRenderer},
      {key:"Designation", label:"Designation", sortable:true, editable:true},
      {key:"SeriesName", label:"Series Name", sortable:true, editable:true },
      {key:"IsAudioRecorded", label:"IsAudioRecorded", sortable:true, render: categoryTagRenderer, editable:true },
      {key:"AudioMP3Distribution", label:"AudioMP3Distribution", sortable:true, editable:true },
      {key:"AudioWAVDistribution", label:"AudioWAVDistribution", sortable:true, editable:true },
      {key:"FullWAVDRCode", label:"FullWAVDRCode", sortable:true, editable:true },
      {key:"Remarks", label:"Remarks", sortable:true, editable:true },
       { key: "IsStartPage", label: "IsStartPage", sortable: true, editable: true },
      { key: "EndPage", label: "EndPage", sortable: true, editable: true },
      { key: "IsInformal", label: "IsInformal", sortable: true, editable: true },
      { key: "IsPPGNotPresent", label: "IsPPGNotPresent", sortable: true, editable: true },
      { key: "DiskMasterDuration", label: "DiskMasterDuration", sortable: true, editable: true },
      {key:"EventRefRemarksCounters", label:"EventRefRemarksCounters", sortable:true, editable:true },
      {key:"EventRefMLID", label:"EventRefMLID", sortable:true, editable:true },
       {key:"EventRefMLID2", label:"EventRefMLID2", sortable:true, editable:true },
       {key:"DubbedLanguage", label:"DubbedLanguage", sortable:true, editable:true, render: categoryTagRenderer },
        {key:"DubbingArtist", label:"DubbingArtist", sortable:true, editable:true },
        {key:"HasSubtitle", label:"HasSubtitle", sortable:true, editable:true },
        {key:"SubTitlesLanguage", label:"SubTitlesLanguage", sortable:true, editable:true, render: categoryTagRenderer },
        {key:"EditingDeptRemarks", label:"EditingDeptRemarks", sortable:true, editable:true },
        {key:"EditingType", label:"EditingType", sortable:true, editable:true, render: categoryTagRenderer },
        {key:"BhajanType", label:"BhajanType", sortable:true, editable:true, render: categoryTagRenderer },
          {key:"IsDubbed", label:"IsDubbed", sortable:true, editable:true },
        {key:"NumberSource", label:"NumberSource", sortable:true, editable:true, render: categoryTagRenderer },
        {key:"TopicSource", label:"TopicSource", sortable:true, editable:true, render: categoryTagRenderer },
        {key:"LastModifiedTimestamp", label:"LastModifiedTimestamp", sortable:true, editable:false },
        {key:"LastModifiedBy", label:"LastModifiedBy", sortable:true, editable:false },
        {key:"LocationWithinAshram", label:"LocationWithinAshram", sortable:true, editable:true },
        {key:"Grading", label:"Grading", sortable:true, editable:true },
        {key:"Segment Duration", label:"Segment Duration", sortable:true, editable:true },
          {key:"TopicGivenBy", label:"TopicGivenBy", sortable:true, editable:true },
          {key:"LockedBy", label:"Locked By", sortable:true, editable:false },
          {key:"LockStatus", label:"Lock Status", sortable:true, editable:false, render: categoryTagRenderer },


  


      // Topic / Number / Granth / language / durations / categories
      { key: "Topic", label: "Topic", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Number", label: "Number", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkGranth", label: "Granth", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Language", label: "Language", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "SubDuration", label: "Sub Duration", sortable: true, editable: true },
      { key: "Segment Category", label: "Segment Category", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "FootageType", label: "Footage Type", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkOccasion", label: "Occasion", sortable: true, render: categoryTagRenderer, editable: true },

    

      // Location fields (4)
      { key: "fkCountry", label: "Country", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkState", label: "State", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkCity", label: "City", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Venue", label: "Venue", sortable: true, editable: true },

      // Additional textual/meta fields
      { key: "Guidance", label: "Guidance", sortable: true, editable: true },
      { key: "Remarks", label: "Remarks", sortable: true, editable: true },
      { key: "Synopsis", label: "Synopsis", sortable: true, editable: true },
      { key: "Keywords", label: "Keywords", sortable: true, render: categoryTagRenderer, editable: true },

      // Satsang specific start/end words (use your actual field names if different)
      { key: "SatsangStart", label: "Satsang Start Words", sortable: true, editable: true },
      { key: "SatsangEnd", label: "Satsang End Words", sortable: true, editable: true },

      // Audio codes / master quality / distribution
      { key: "AudioWAVDRCode", label: "Audio WAV Code", sortable: true, editable: true },
      { key: "AudioMP3DRCode", label: "Audio MP3 Code", sortable: true, editable: true },
      { key: "Masterquality", label: "DR Master Quality", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "DistributionDriveLink", label: "DR Distribution Link", sortable: true, editable: true },
      { key: "fkEventCategory", label: "Event Category", sortable: true, render: categoryTagRenderer, editable: true },
 { key: "DistributionDriveLink", label: "DistributionDriveLink", sortable: true, editable: true },
  { key: "ProductionBucket", label: "Production Bucket", sortable: true, render: categoryTagRenderer, editable: true },
      // DR filename and other ML identifiers
      {
  key: "ContentFromDetailCity",
  label: "Content - Detail - City",
  sortable: true,
  editable: false,
  render: (_v: any, row: any) => {
    // Use backend-computed field if available
    if (row.ContentFromDetailCity) {
      return row.ContentFromDetailCity;
    }

    // Prevent fallback when EventRefMLID is empty
    if (!row.EventRefMLID) {
      return ""; // or return null;
    }

    // Fallback: build value manually if needed
    const parts = [row.ContentFrom, row.Detail, row.fkCity].filter(Boolean);
    return parts.join(" - ");
  },
},


    ],
  },

  
  digitalrecordings: {
    title: "Digital Recordings",
    apiEndpoint: "/digitalrecording",
    idKey: "RecordingCode",
    detailsType: "digitalrecording",
    groupBy: "Yr", 
    columns : [
      { key: "Yr", label: "Year", sortable: true, editable: true },
      { key: "EventName", label: "Event Name", sortable: true, editable: true },
      { key: "fkEventCategory", label: "Event Category", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "fkEventCode", label: "fkEventCode", sortable: true, editable: true },
      { key: "RecordingName", label: "RecordingName", sortable: true, editable: true },
      { key: "RecordingCode", label: "RecordingCode", sortable: true, editable: true },
       { key: "Duration", label: "Duration", sortable: true, editable: true },
        { key: "DistributionDriveLink", label: "DistributionDriveLink", sortable: true, editable: true },
        { key: "BitRate", label: "BitRate", sortable: true, editable: true },
        { key: "Dimension", label: "Dimension", sortable: true,render: categoryTagRenderer, editable: true },
         { key: "Masterquality", label: "Masterquality", sortable: true,render: categoryTagRenderer, editable: true },
          { key: "fkMediaName", label: "fkMediaName", sortable: true,render: categoryTagRenderer, editable: true },
          { key: "Filesize", label: "Filesize", sortable: true, editable: true },
           { key: "FilesizeInBytes", label: "FilesizeInBytes", sortable: true, editable: true },
      { key: "NoOfFiles", label: "NoOfFiles", sortable: true, editable: true },
      { key: "RecordingRemarks", label: "RecordingRemarks", sortable: true, editable: true },
      { key: "CounterError", label: "CounterError", sortable: true, editable: true },
      { key: "ReasonError", label: "ReasonError", sortable: true, editable: true },
      { key: "MasterProductTitle", label: "MasterProductTitle", sortable: true, editable: true },
      { key: "fkDistributionLabel", label: "fkDistributionLabel", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "ProductionBucket", label: "ProductionBucket", sortable: true,render: categoryTagRenderer, editable: true },
      { key: "fkDigitalMasterCategory", label: "fkDigitalMasterCategory", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "AudioBitrate", label: "AudioBitrate", sortable: true, editable: true },
      { key: "AudioTotalDuration", label: "AudioTotalDuration", sortable: true, editable: true },
      { key: "QcRemarksCheckedOn", label: "QcRemarksCheckedOn", sortable: true, editable: true },
      { key: "PreservationStatus", label: "PreservationStatus", sortable: true,render: categoryTagRenderer, editable: true },
      { key: "QCSevak", label: "QCSevak", sortable: true, editable: true },
      { key: "QcStatus", label: "QcStatus", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true, editable:false },
      { key: "SubmittedDate", label: "SubmittedDate", sortable: true, editable: true },
      { key: "PresStatGuidDt", label: "PresStatGuidDt", sortable: true, editable: true },
      { key: "InfoOnCassette", label: "InfoOnCassette", sortable: true, editable: true },
      { key: "IsInformal", label: "IsInformal", sortable: true, editable: true },
      { key: "AssociatedDR", label: "AssociatedDR", sortable: true, editable: true },
      { key: "Teams", label: "Teams", sortable: true, render: categoryTagRenderer, editable: true },
    ],
  },

digitalrecordings_gsheet: {
  title: "Project Hub",
  apiEndpoint: "/google-sheet/digital-recordings", 
  idKey: "RecordingCode", 
  detailsType: "digitalrecording",
  disableRowClick: false,
  showAddButton: true,   
  keyMap: {
    "Event Code": "fkEventCode",
    "Recording Name": "RecordingName",
    "Recording Code": "RecordingCode",
    "Duration": "Duration",
    "Distribution Drive Link": "DistributionDriveLink",
    "Bit Rate": "BitRate",
    "Dimension": "Dimension",
    "Master Quality": "Masterquality",
    "Media Name": "fkMediaName",
    "File Size": "Filesize",
    "File Size (Bytes)": "FilesizeInBytes",
    "Number of Files": "NoOfFiles",
    "Recording Remarks": "RecordingRemarks",
    "Counter Error": "CounterError",
    "Reason Error": "ReasonError",
    "Master Product Title": "MasterProductTitle",
    "Distribution Label": "fkDistributionLabel",
    "Production Bucket": "ProductionBucket",
    "Digital Master Category": "fkDigitalMasterCategory",
    "Audio Bitrate": "AudioBitrate",
    "Audio Total Duration": "AudioTotalDuration",
    "QC Remarks Checked On": "QcRemarksCheckedOn",
    "Preservation Status": "PreservationStatus",
    "QC Sevak": "QCSevak",
    "QC Status": "QcStatus",
    "Last Modified Timestamp": "LastModifiedTimestamp",
    "Submitted Date": "SubmittedDate",
    "Preservation Status Guideline Date": "PresStatGuidDt",
    "Info on Cassette": "InfoOnCassette",
    "Is Informal": "IsInformal",
    "Associated DR": "AssociatedDR",
    "Teams": "Teams",
    "ML Unique ID": "MLUniqueID", 
    "Audio WAV Code": "AudioWAVDRCode", 
  },
  columns: [
    { key: "fkEventCode", label: "Event Code", sortable: true, editable: true },
    { key: "RecordingName", label: "Recording Name", sortable: true, editable: true },
    { key: "RecordingCode", label: "Recording Code", sortable: true, editable: true },
    { key: "Duration", label: "Duration", sortable: true, editable: true },
    { key: "DistributionDriveLink", label: "Distribution Drive Link", sortable: true, editable: true },
    { key: "BitRate", label: "Bit Rate", sortable: true, editable: true },
    { key: "Dimension", label: "Dimension", sortable: true, editable: true, render: categoryTagRenderer },
    { key: "Masterquality", label: "Master Quality", sortable: true, editable: true, render: categoryTagRenderer },
    { key: "fkMediaName", label: "Media Name", sortable: true, editable: true },
    { key: "Filesize", label: "File Size", sortable: true, editable: true },
    { key: "FilesizeInBytes", label: "File Size (Bytes)", sortable: true, editable: true },
    { key: "NoOfFiles", label: "Number of Files", sortable: true, editable: true },
    { key: "RecordingRemarks", label: "Recording Remarks", sortable: true, editable: true },
    { key: "CounterError", label: "Counter Error", sortable: true, editable: true },
    { key: "ReasonError", label: "Reason Error", sortable: true, editable: true },
    { key: "MasterProductTitle", label: "Master Product Title", sortable: true, editable: true },
    { key: "fkDistributionLabel", label: "Distribution Label", sortable: true, editable: true },
    { key: "ProductionBucket", label: "Production Bucket", sortable: true, editable: true, render: categoryTagRenderer },
    { key: "fkDigitalMasterCategory", label: "Digital Master Category", sortable: true, editable: true, render: categoryTagRenderer },
    { key: "AudioBitrate", label: "Audio Bitrate", sortable: true, editable: true },
    { key: "AudioTotalDuration", label: "Audio Total Duration", sortable: true, editable: true },
    { key: "QcRemarksCheckedOn", label: "QC Remarks Checked On", sortable: true, editable: true },
    { key: "PreservationStatus", label: "Preservation Status", sortable: true, editable: true, render: categoryTagRenderer },
    { key: "QCSevak", label: "QC Sevak", sortable: true, editable: true },
    { key: "QcStatus", label: "QC Status", sortable: true, editable: true },
    { key: "LastModifiedTimestamp", label: "Last Modified Timestamp", sortable: true, editable: false },
    { key: "SubmittedDate", label: "Submitted Date", sortable: true, editable: true },
    { key: "PresStatGuidDt", label: "Preservation Status Guideline Date", sortable: true, editable: true },
    { key: "InfoOnCassette", label: "Info on Cassette", sortable: true, editable: true },
    { key: "IsInformal", label: "Is Informal", sortable: true, editable: true },
    { key: "AssociatedDR", label: "Associated DR", sortable: true, editable: true },
    { key: "Teams", label: "Teams", sortable: true, editable: true, render: categoryTagRenderer },
    { key: "MLUniqueID", label: "ML Unique ID", sortable: true, editable: true }, 
    { key: "AudioWAVDRCode", label: "Audio WAV Code", sortable: true, editable: true }, 
  ],
},

  aux: {
    title: "Aux File",
    apiEndpoint: "/auxfiles",
    idKey: "new_auxid",
    detailsType: "aux",
     columns : [
        { key: "new_auxid", label: "New aux id", sortable: true, editable: true },
        { key: "AuxCode", label: "AuxCode", sortable: true, editable: true },
        { key: "AuxFileType", label: "AuxFileType", sortable: true,render: categoryTagRenderer, editable: true },
        { key: "AuxLanguage", label: "AuxLanguage", sortable: true, editable: true },
        { key: "fkMLID", label: "fkMLID", sortable: true, editable: true },
        { key: "AuxTopic", label: "AuxTopic", sortable: true, editable: true },
        { key: "NotesRemarks", label: "NotesRemarks", sortable: true, editable: true },
        { key: "GoogleDriveLink", label: "GoogleDriveLink", sortable: true, editable: true },
        { key: "NoOfFiles", label: "NoOfFiles", sortable: true, editable: true },
        { key: "FilesizeBytes", label: "FilesizeBytes", sortable: true, editable: true },
        { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true, editable: false },
        { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true, editable: false },
        { key: "ProjFileCode", label: "ProjFileCode", sortable: true, editable: true },
        { key: "ProjFileSize", label: "ProjFileSize", sortable: true, editable: true },
        { key: "ProjFileName", label: "ProjFileName", sortable: true, editable: true },
        { key: "SRTLink", label: "SRTLink", sortable: true, editable: true },
        { key: "CreatedOn", label: "CreatedOn", sortable: true, editable: true },
        { key: "CreatedBy", label: "CreatedBy", sortable: true, editable: true },
        { key: "ModifiedOn", label: "ModifiedOn", sortable: true, editable: true },
        { key: "ModifiedBy", label: "ModifiedBy", sortable: true, editable: true },
    ],
  },
  auxfiletype: {
    title: "Aux File Type", apiEndpoint: "/aux-file-type", idKey: "AuxTypeID", detailsType: "auxfiletype", isDropdown: true,
    columns: [
      { key: "AuxTypeID", label: "AuxTypeID", sortable: true, editable: true },
      { key: "AuxFileType", label: "AuxFileType", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true },
    ],
  },
  audio: {
    title: "Audio", apiEndpoint: "/audio", idKey: "AID", detailsType: "audio", isDropdown: true,
    columns: [
      { key: "AID", label: "Audio ID", sortable: true, editable: true },
      { key: "AudioList", label: "AudioList", sortable: true, editable: true },
      { key: "Distribution", label: "Distribution", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true }, 
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true },
    ],
  },
  bhajanType: {
    title: "Bhajan Type", apiEndpoint: "/bhajan-type", idKey: "BTID", detailsType: "bhajanType", isDropdown: true,
    columns: [
      { key: "BTID", label: "BTID", sortable: true, editable: true },
      { key: "BhajanName", label: "BhajanName", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true },
    ],
  },
  digitalMasterCategory: {
    title: "Digital Master Category", apiEndpoint: "/digital-master-category", idKey: "DMCID", detailsType: "digitalMasterCategory", isDropdown: true,
    columns: [
      { key: "DMCID", label: "DMCID", sortable: true, editable: true },
      { key: "DMCategory_name", label: "DMCategory_name", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true },
    ],
  },
  distributionLabel: {
    title: "Distribution Label", apiEndpoint: "/distribution-label", idKey: "LabelID", detailsType: "distributionLabel", isDropdown: true,
    columns: [
      { key: "LabelID", label: "Label ID", sortable: true, editable: true },
      { key: "LabelName", label: "Label Name", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true },
    ],
  },
  editingType: {
    title: "Editing Type", apiEndpoint: "/editing-type", idKey: "EdID", detailsType: "editingType", isDropdown: true,
    columns: [
      { key: "EdID", label: "EdID", sortable: true, editable: true },
      { key: "EdType", label: "EdType", sortable: true, editable: true },
      { key: "AudioVideo", label: "AudioVideo", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true },
    ],
  },
  editingstatus: {
    title: "Editing Status", apiEndpoint: "/editing-status", idKey: "EdID", detailsType: "editingStatus", isDropdown: true,
    columns: [
      { key: "EdID", label: "EdID", sortable: true, editable: true },
      { key: "EdType", label: "EdType", sortable: true, editable: true },
      { key: "AudioVideo", label: "AudioVideo", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true },
    ],
  },
  eventCategory: {
    title: "Event Category", apiEndpoint: "/event-category", idKey: "EventCategoryID", detailsType: "eventCategory", isDropdown: true,
    columns: [
      { key: "EventCategoryID", label: "EventCategoryID", sortable: true, editable: true },
      { key: "EventCategory", label: "EventCategory", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true },
    ],
  },
  footageType: {
    title: "Footage Type", apiEndpoint: "/footage-type", idKey: "FootageID", detailsType: "footageType", isDropdown: true,
    columns: [
      { key: "FootageID", label: "Footage ID", sortable: true, editable: true },
      { key: "FootageTypeList", label: "FootageTypeList", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true },
    ],
  },
  formatType: {
    title: "Format Type", apiEndpoint: "/format-type", idKey: "FTID", detailsType: "formatType", isDropdown: true,
    columns: [
      { key: "FTID", label: "FTID", sortable: true, editable: true },
      { key: "Type", label: "Type", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true},
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true},
    ],
  },
  granths: {
    title: "Granths", apiEndpoint: "/granths", idKey: "ID", detailsType: "granths", isDropdown: true,
    columns: [
      { key: "ID", label: "ID", sortable: true, editable: true },
      { key: "Name", label: "Name", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true },
    ],
  },
  language: {
    title: "Language", apiEndpoint: "/language", idKey: "STID", detailsType: "language", isDropdown: true,
    columns: [
      { key: "STID", label: "STID", sortable: true, editable: true },
      { key: "TitleLanguage", label: "TitleLanguage", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true},
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true},
    ],
  },
  newEventCategory: {
    title: "New Event Category", apiEndpoint: "/new-event-category", idKey: "SrNo", detailsType: "newEventCategory", isDropdown: true,
    columns: [
      { key: "SrNo", label: "SrNo", sortable: true, editable: true },
      { key: "NewEventCategoryName", label: "NewEventCategoryName", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true },
      
    ],
  },
  newCities: {
    title: "New Cities", apiEndpoint: "/new-cities", idKey: "CityID", detailsType: "newCities", isDropdown: true,
    columns: [
      { key: "CityID", label: "City ID", sortable: true, editable: true },
      { key: "City", label: "City", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true },
    ],
  },
  newCountries: {
    title: "New Countries", apiEndpoint: "/new-countries", idKey: "CountryID", detailsType: "newCountries", isDropdown: true,
    columns: [
      { key: "CountryID", label: "Country ID", sortable: true, editable: true },
      { key: "Country", label: "Country", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true },
    ],
  },
  newStates: {
    title: "New States", apiEndpoint: "/new-states", idKey: "StateID", detailsType: "newStates", isDropdown: true,
    columns: [
      { key: "StateID", label: "State ID", sortable: true, editable: true },
      { key: "State", label: "State", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true},
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true},
    ],
  },
  masterquality: {
    title: "Master Quality", apiEndpoint: "/master-quality", idKey: "MQID", detailsType: "masterquality", isDropdown: true,
    columns: [
      { key: "MQID", label: "MQID", sortable: true, editable: true },
      { key: "MQName", label: "MQName", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true},
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true},
    ],
  },
  organization: {
    title: "Organizations", apiEndpoint: "/organizations", idKey: "OrganizationID", detailsType: "organization", isDropdown: true,
    columns: [
      { key: "OrganizationID", label: "Organization ID", sortable: true, editable: true },
      { key: "Organization", label: "Organization", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true },
    ],
  },
  occasions: {
    title: "Occasions", apiEndpoint: "/occasions", idKey: "OccasionID", detailsType: "occasions", isDropdown: true,
    columns: [
      { key: "OccasionID", label: "Occasion ID", sortable: true, editable: true },
      { key: "Occasion", label: "Occasion", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true },
    ],
  },
  topicNumberSource: {
    title: "Topic Number Source", apiEndpoint: "/topic-number-source", idKey: "TNID", detailsType: "topicNumberSource", isDropdown: true,
    columns: [
      { key: "TNID", label: "TNID", sortable: true, editable: true },
      { key: "TNName", label: "TNName", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true },
    ],
  },
  timeOfDay: {
    title: "Time of Day", apiEndpoint: "/time-of-day", idKey: "TimeID", detailsType: "timeOfDay", isDropdown: true,
    columns: [
      { key: "TimeID", label: "Time ID", sortable: true, editable: true },
      { key: "TimeList", label: "Time List", sortable: true, editable: true },
      { key: "LastModifiedTimestamp", label: "LastModifiedTimestamp", sortable: true },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true },
    ],
  },
  topicgivenby: {
    title: "Topic Given By", apiEndpoint: "/topic-given-by", idKey: "TGBID", detailsType: "topicgivenby", isDropdown: true,
    columns: [
      { key: "TGBID", label: "TGBID", sortable: true, editable: true },
      { key: "TGB_Name", label: "TGB_Name", sortable: true, editable: true },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true},
      { key: "LastModifiedTs", label: "LastModifiedTs", sortable: true },
    ],
  },
  segmentcategory: {
    title: "Segment Category", apiEndpoint: "/segment-category", idKey: "SegCatID", detailsType: "segmentcategory", isDropdown: true,
    columns: [
      { key: "SegCatID", label: "SegCatID", sortable: true, editable: true },
      { key: "SegCatName", label: "SegCatName", sortable: true, editable: true },
      { key: "LastModifiedBy", label: "LastModifiedBy", sortable: true  },
      { key: "LastModifiedTs", label: "LastModifiedTs", sortable: true },
    ],
  },
  eventtimeline: {
    title: "Event Timeline",
    apiEndpoint: "/events",
    idKey: "EventID",
    detailsType: "event",
    isTimeline: true, 
    columns: [
       { key: "EventID", label: "Event ID", sortable: true, editable: true }, 
       { key: "EventCode", label: "Event Code", sortable: true, editable: true }, 
       { key: "Yr", label: "Year", sortable: true, editable: true }, 
       { key: "SubmittedDate", label: "Submitted Date", sortable: true, editable: true }, 
       
       { key: "EventName", label: "Event Name", sortable: true, editable: true }, 
      
       { key: "NewEventCategory", label: "New Event Category", sortable: true, filterable: true, render: categoryTagRenderer, editable: true }, 
       { key: "EventRemarks", label: "Event Remarks", sortable: true, editable: true }, 
       { key: "EventMonth", label: "Event Month", sortable: true, editable: true }, 
       { key: "CommonID", label: "Common ID", sortable: true, editable: true }, 
       { key: "IsSubEvent1", label: "Is Sub Event1", sortable: true, editable: true }, 
       { key: "IsAudioRecorded", label: "Is Audio Record", sortable: true, editable: true }, 
       { key: "PravachanCount", label: "Pravachan Count", sortable: true, editable: true }, 
       { key: "UdgoshCount", label: "Udgosh Count", sortable: true, editable: true }, 
       { key: "PaglaCount", label: "Pagla Count", sortable: true, editable: true }, 
       { key: "PratishthaCount", label: "Pratishtha Count", sortable: true, editable: true }, 
       { key: "SummaryRemarks", label: "Summary Remarks", sortable: true, editable: true }, 
       { key: "Pra-SU-duration", label: "Pra-SU-duration", sortable: true, editable: true }, 
       { key: "LastModifiedBy", label: "Last Modified By", sortable: true, editable: false }, 
       { key: "LastModifiedTimestamp", label: "Last Modified Timestamp", sortable: true, editable: false }, 
       { key: "NewEventFrom", label: "New Event From", sortable: true, editable: true }, 
       { key: "NewEventTo", label: "New Event To", sortable: true, editable: true },
    ],
  },
  edited_highlights: {
    title: "List of Edited Highlights",
    apiEndpoint: "/edited-highlights",
    idKey: "RecordingCode",
    detailsType: "highlight",
    columns: [
     { key: "Yr", label: "Event Year", sortable: true, editable: true },
     {
        key: "EventDisplay",
        label: "Event Name - EventCode",
        sortable: true,
        editable: false,
        render: (_v: any, row: any) => {
          const en = row.EventName || "";
          const ec = row.EventCode || "";
          return `${en}${en && ec ? " - " : ""}${ec}`;
        },
      },
      { key: "RecordingName", label: "Recording Name", sortable: true, editable: true },
      { key: "Duration", label: "Duration", sortable: true, editable: true },
      { key: "RecordingCode", label: "Recording Code", sortable: true, editable: true },
       { key: "FromDate", label: "Event From Date", sortable: true, editable: true },
      { key: "ToDate", label: "Event To Date", sortable: true, editable: true },
      { key: "RecordingRemarks", label: "Recording Remarks", sortable: true, editable: true },
      { key: "EventRemarks", label: "Event Remarks", sortable: true, editable: false },
      
    ],
  },

  non_event_production: {
    title: "Non Event Production",
    apiEndpoint: "/non-event-production",
    idKey: "SMCode",
    detailsType: "non_event_production",
    columns: [
      { key: "SMCode", label: "SMCode", sortable: true, editable: true },
      { key: "PostingDate", label: "Posting Date", sortable: true, editable: true },
      { key: "Teams", label: "Teams", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "DistributionPlatforms", label: "Distribution Platforms", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Bucket", label: "Bucket", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Language", label: "Language", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "SpecialDay", label: "Special Day", sortable: true, render: categoryTagRenderer, editable: true },
      { key: "Duration", label: "Duration", sortable: true, editable: true },
      { key: "First3Words", label: "First 3 Words", sortable: true, editable: true },
      { key: "Last3Words", label: "Last 3 Words", sortable: true, editable: true },
      { key: "PostingMonth", label: "Posting Month", sortable: true, editable: true },
      { key: "SMSubtitle?", label: "SM Subtitle?", sortable: true, editable: true },
      { key: "PostedLink", label: "Posted Link", sortable: true, editable: true },
      { key: "Asset", label: "Asset", sortable: true, editable: true },
      { key: "PostName", label: "Post Name", sortable: true, editable: true },
      { key: "CreatedTimestamp", label: "Created Timestamp", sortable: true, editable: false },
      { key: "AuxFiles", label: "Aux Files", sortable: true, editable: true },
      { key: "SMFilesize", label: "SM Filesize", sortable: true, editable: true },
      { key: "Remarks", label: "Remarks", sortable: true, editable: true },
    ],
  },

};

const DATA_SHARING_COLUMNS = [
  { key: "Yr", label: "Year", sortable: true, editable: true },
  { key: "ContentFrom", label: "Content From Date", sortable: true, editable: true },
  { key: "DetailSub", label: "Detail + Subdetail", sortable: true, editable: false },
  { key: "SubDuration", label: "Sub Duration", sortable: true, editable: true },
  { key: "Topic", label: "Topic", sortable: true, render: categoryTagRenderer, editable: true },
  { key: "Number", label: "PatrankNumber", sortable: true, render: categoryTagRenderer, editable: true },
  { key: "fkGranth", label: "Granth", sortable: true, render: categoryTagRenderer, editable: true },
  { key: "fkOccasion", label: "Occasion", sortable: true, render: categoryTagRenderer, editable: true },
  { key: "fkCity", label: "City", sortable: true, render: categoryTagRenderer, editable: true },
  { key: "fkState", label: "State", sortable: true, render: categoryTagRenderer, editable: true },
  { key: "fkCountry", label: "Country", sortable: true, render: categoryTagRenderer, editable: true },
  { key: "EventDisplay", label: "Event Name", sortable: true, editable: false },
  { key: "Remarks", label: "Remarks", sortable: true, editable: true },
  { key: "Guidance", label: "Guidance", sortable: true, editable: true },
  { key: "MLUniqueID", label: "ML Unique ID", sortable: true, editable: false } // Kept for reference/clicking
];

VIEW_CONFIGS.data_sharing_ps = {
  title: "PS",
  apiEndpoint: "/data-sharing/ps",
  idKey: "MLUniqueID",
  detailsType: "medialog",
  columns: DATA_SHARING_COLUMNS
};

VIEW_CONFIGS.data_sharing_su = {
  title: "SU",
  apiEndpoint: "/data-sharing/su",
  idKey: "MLUniqueID",
  detailsType: "medialog",
  columns: DATA_SHARING_COLUMNS
};

VIEW_CONFIGS.data_sharing_dyatra = {
  title: " Dyatra Satsangs",
  apiEndpoint: "/data-sharing/dyatra",
  idKey: "MLUniqueID",
  detailsType: "medialog",
  columns: DATA_SHARING_COLUMNS
};

VIEW_CONFIGS.data_sharing_gm = {
  title: " GM (PPG Approved)",
  apiEndpoint: "/data-sharing/gm",
  idKey: "MLUniqueID",
  detailsType: "medialog",
  columns: DATA_SHARING_COLUMNS
};

VIEW_CONFIGS.data_sharing_prasangik = {
  title: "Prasangik Udbodhan",
  apiEndpoint: "/data-sharing/prasangik",
  idKey: "MLUniqueID",
  detailsType: "medialog",
  columns: DATA_SHARING_COLUMNS
};

VIEW_CONFIGS.data_sharing_nemiji = {
  title: "Nemiji Sessions",
  apiEndpoint: "/data-sharing/nemiji",
  idKey: "MLUniqueID",
  detailsType: "medialog",
  columns: DATA_SHARING_COLUMNS
};

// Digital Recordings whose PreservationStatus is "Discard" (main view only shows Preserve/empty)
VIEW_CONFIGS.digitalrecordings_discard = {
  ...VIEW_CONFIGS.digitalrecordings,
  title: "Discard DR",
  apiEndpoint: "/digitalrecording/discard",
};

// Maps each view id to the exact resource name stored in user.permissions
// (must match the labels in Sidebar.tsx and APP_RESOURCES in UserManagement.tsx).
// View titles often differ from these names, so we can't rely on `title` for permission checks.
const VIEW_PERMISSION_RESOURCES: Record<string, string> = {
  digitalrecordings_gsheet: "Project Hub",
  satsang_dashboard: "Satsang Search",
  events: "Events",
  non_event_production: "Non Event Production",
  eventtimeline: "Event Timeline",
  digitalrecordings: "Digital Recordings",
  digitalrecordings_discard: "Discard DR",
  medialog_all: "ML formal & Informal",
  medialog_formal: "ML Formal",
  medialog_pending_gsheet: "MLFormal (Pending Push to DB)",
  medialog_all_except_satsang: "All Except Satsang",
  medialog_satsang_extracted_clips: "Satsang Extracted Clips",
  medialog_satsang_category: "Satsang Category (AS IS)",
  data_sharing_ps: "PS",
  data_sharing_su: "SU",
  data_sharing_dyatra: "Dyatra Satsangs",
  data_sharing_gm: "GM (PPG Approved)",
  data_sharing_prasangik: "Prasangik Udbodhan",
  data_sharing_nemiji: "Nemiji Sessions",
  aux: "Aux Files",
  audio: "Audio",
  auxfiletype: "Aux File Type",
  bhajanType: "Bhajan Type",
  digitalMasterCategory: "Digital Master Category",
  distributionLabel: "Distribution Label",
  editingstatus: "Editing Status",
  editingType: "Editing Type",
  eventCategory: "Event Category",
  footageType: "Footage Type",
  formatType: "Format Type",
  granths: "Granths",
  language: "Language",
  masterquality: "Master Quality",
  newEventCategory: "New Event Category",
  newCities: "New Cities",
  newCountries: "New Countries",
  newStates: "New States",
  occasions: "Occasions",
  organization: "Organization",
  timeOfDay: "Time Of Day",
  topicNumberSource: "Topic Number Source",
  topicgivenby: "TopicGivenBy",
  segmentcategory: "Segment Category",
  edited_highlights: "List of Edited Highlights",
};

type SidebarStackItem = {
  type: string;
  data: Record<string, any>;
  title: string;
};

// ===================================================================================
// --- 2. MAIN APP COMPONENT ---
// ===================================================================================

export default function App() {
  const [sidebarStack, setSidebarStack] = useState<SidebarStackItem[]>([]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeView, setActiveView] = useState("dashboard");
  const [initialFilters, setInitialFilters] = useState<Record<string, any> | undefined>(undefined);
  const isMobile = useMobile();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { user } = useAuth();
  
  const [selectedViewsForMgmt, setSelectedViewsForMgmt] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isColumnMgmtDialogOpen, setIsColumnMgmtDialogOpen] = useState(false);

  // --- NEW STATE: Version to force re-renders when columns are saved ---
  const [layoutVersion, setLayoutVersion] = useState(0);

  const [changesSummary, setChangesSummary] = useState<string[]>(() => {
    try {
      const savedSummary = localStorage.getItem('columnChangesSummary');
      return savedSummary ? JSON.parse(savedSummary) : [];
    } catch (error) {
      console.error("Failed to parse changes summary from localStorage", error);
      return [];
    }
  });

  const updateChangesSummary = (newSummary: string) => {
    setChangesSummary(prev => {
      const updatedSummary = [...prev, newSummary];
      localStorage.setItem('columnChangesSummary', JSON.stringify(updatedSummary));
      return updatedSummary;
    });
  };

  const clearChangesSummary = () => {
    setChangesSummary([]);
    localStorage.removeItem('columnChangesSummary');
  };

 const { data: allUsers } = useQuery({
  queryKey: ['allUsersForColumnMgmt'],
  queryFn: async () => {
    const token = localStorage.getItem('app-token');
    const resp = await fetch(`${API_BASE_URL}/users`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      }
    });

    if (resp.status === 401) {
      console.error("Session expired or unauthorized");
      throw new Error('Unauthorized');
    }

    if (!resp.ok) throw new Error('Failed to fetch users');
    
    const users = await resp.json();
    return users.map((u: any) => ({ 
      id: u.id, 
      name: u.name || u.email, 
      email: u.email 
    }));
  },
  enabled: !!user && (user.role === 'Admin' || user.role === 'Owner'),
});

  useEffect(() => {
    if (isMobile) {
      setSidebarCollapsed(true);
    }
  }, [isMobile]);

  const handleCloseSidebar = () => setSidebarStack([]);
  const handlePopSidebar = () => setSidebarStack((prev) => prev.slice(0, -1));

  const handleRowSelect = (row: any, type: string) => {
    const config = Object.values(VIEW_CONFIGS).find(v => v.detailsType === type);
    const title = config ? `${config.title} Details` : "Details";
    setSidebarStack([{ type, data: row, title }]);
  };

  const handlePushSidebar = (item: SidebarStackItem) => {
    setSidebarStack((prev) => [...prev, item]);
  };
  
  const getLayoutKeys = (viewId: string, userId?: string | null) => {
    const prefix = userId ? `user-${userId}-view-${viewId}` : `global-view-${viewId}`;
    return {
      orderKey: `column-order-${prefix}`,
      hiddenKey: `hidden-columns-${prefix}`,
    };
  };

  const manageableViews = useMemo(() => {
    return Object.entries(VIEW_CONFIGS)
      .filter(([, config]) => config.apiEndpoint && config.columns)
      .map(([id, config]) => ({ id, title: config.title, columns: config.columns }));
  }, []);

  const getVisibleColumnKeysForMgmt = (viewId: string) => {
    const config = VIEW_CONFIGS[viewId];
    if (!config) return [];
    const { orderKey } = getLayoutKeys(viewId); 
    const savedState = localStorage.getItem(orderKey);
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        return Array.isArray(parsed) ? parsed : config.columns.map((c: any) => c.key);
      } catch (e) { console.error("Failed to parse column order", e); }
    }
    return config.columns.map((c: any) => c.key);
  };

 const activeColumns = useMemo(() => {
    const config = VIEW_CONFIGS[activeView];
    if (!config || !config.columns) return [];

    const hardcodedColumns = config.columns;
    let savedKeys: string[] = [];
    
    if (user?.id) {
        const { orderKey } = getLayoutKeys(activeView, user.id);
        const savedData = localStorage.getItem(orderKey);
        if (savedData) {
            try { savedKeys = JSON.parse(savedData); } catch (e) { console.error("Error parsing user columns", e); }
        }
    }

    if (savedKeys.length === 0) {
        const { orderKey: globalKey } = getLayoutKeys(activeView, null);
        const globalData = localStorage.getItem(globalKey);
        if (globalData) {
            try { savedKeys = JSON.parse(globalData); } catch (e) { console.error("Error parsing global columns", e); }
        }
    }

    if (savedKeys.length === 0) {
        return hardcodedColumns;
    }

    const knownKeys = new Set(hardcodedColumns.map((c: any) => c.key));
    
    // 👇 FIX: Added `key && typeof key === "string"` to ignore null/undefined keys from localStorage
    const extraColumns = savedKeys
      .filter((key) => key && typeof key === "string" && !knownKeys.has(key))
      .map((key) => ({
        key: key,
        label: key.replace(/([A-Z])/g, " $1").replace(/_/g, " ").trim().replace(/^./, (str) => str.toUpperCase()),
        sortable: true,
        editable: false,
        isCustom: false,
      }));

    return [...hardcodedColumns, ...extraColumns];
  }, [activeView, user?.id, layoutVersion]);

  const { data: eventsLookup = {} } = useQuery<Record<string, any>>({
    queryKey: ["events-lookup"],
    queryFn: async () => {
      const token = localStorage.getItem('app-token');
      const res = await fetch(`${API_BASE_URL}/events?limit=100000`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      const body = await res.json();
      const events = Array.isArray(body) ? body : (body.data || []);
      const lookup: Record<string, any> = {};
      events.forEach((ev: any) => {
        if (ev.EventCode) lookup[ev.EventCode] = ev;
      });
      return lookup;
    },
    enabled: activeView === "digitalrecordings" || activeView === "digitalrecordings_discard",
    staleTime: 5 * 60 * 1000,
  });

 const renderView = () => {
  switch (activeView) {
    case "dashboard": return <Dashboard  />;
    case "ai-assistant": return <AIAssistant />;
    case "user-management": return <UserManagement />;
case "column-management":
    if (user?.role !== 'Admin' && user?.role !== 'Owner') {
      return (
        <div className="p-4 md:p-6 flex flex-col items-center justify-center text-center h-full">
            <AlertTriangle className="w-16 h-16 text-yellow-500 mb-4" />
            <h1 className="text-2xl font-bold text-white">Permission Denied</h1>
            <p className="text-slate-400 mt-2">You do not have permission to access the Column Management page.</p>
        </div>
      );
    }
  return (
    <div style={{ padding: isMobile ? "1rem 0.75rem" : "1rem" }}>
      <h1 style={{ fontSize: isMobile ? "1.5rem" : "1.875rem", fontWeight: "bold", color: "var(--foreground)", marginBottom: "1.5rem", paddingLeft: isMobile ? "0.75rem" : 0, paddingRight: isMobile ? "0.75rem" : 0 }}>
        Column Management
      </h1>

      <Card style={{ 
        maxWidth: isMobile ? "100%" : "1200px", 
        margin: isMobile ? "1rem 0.75rem" : "2rem auto", 
        padding: isMobile ? "1rem" : "1.5rem", 
        borderRadius: "0.75rem", 
        boxShadow: "0 4px 20px rgba(0,0,0,0.3)", 
        // FIX: Replaced "auto" with a calc height so the list creates a scrollbar on mobile
        height: isMobile ? "calc(100vh - 160px)" : "480px", 
        display: "flex", 
        flexDirection: "column", 
        backgroundColor: "#000", 
        border: "1px solid rgb(51 65 85)" 
      }}>
        <CardHeader style={{ paddingBottom: isMobile ? "0.75rem" : "1rem" }}>
          <CardTitle style={{ fontSize: isMobile ? "1rem" : "1.25rem", fontWeight: 600 }}>Manage Column Layouts</CardTitle>
          <CardDescription style={{ fontSize: isMobile ? "0.875rem" : "1rem", color: "rgb(148 163 184)" }}>
            Select views to configure their default column layout for guests or specific users.
          </CardDescription>
        </CardHeader>

        <CardContent style={{ 
          flex: 1, 
          display: "flex", 
          flexDirection: "column", 
          gap: "1rem",
          paddingTop: "0.5rem", 
          overflow: "hidden"
        }}>
          {/* Views List - Scrollable */}
          <div style={{ 
            flex: 1, 
            overflowY: "auto", 
            borderRadius: "0.5rem", 
            border: "1px solid rgb(51 65 85)", 
            padding: "0.5rem", 
            backgroundColor: "#000", 
            scrollbarWidth: "thin", 
            scrollbarColor: "#475569 #1e293b",
          }} className="scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-800">
            {manageableViews.map((view) => (
              <label key={view.id} style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: "0.75rem", 
                padding: "0.5rem", 
                cursor: "pointer", 
                borderRadius: "0.375rem" 
              }} className="hover:bg-slate-800/50">
                <input
                  type="checkbox"
                  checked={selectedViewsForMgmt.includes(view.id)}
                  onChange={(e) => {
                    if (e.target.checked)
                      setSelectedViewsForMgmt([ ...selectedViewsForMgmt, view.id ]);
                    else
                      setSelectedViewsForMgmt(selectedViewsForMgmt.filter((id) => id !== view.id));
                  }}
                  style={{ height: "1rem", width: "1rem", borderRadius: "0.25rem", backgroundColor: "rgb(51 65 85)", border: "1px solid rgb(71 85 105)", accentColor: "#3b82f6", flexShrink: 0 }}
                />
                <span style={{ color: "rgb(226 232 240)", fontSize: isMobile ? "0.875rem" : "1rem" }}>{view.title}</span>
              </label>
            ))}
          </div>

          {/* Button */}
      <Button
            onClick={() => {
              if (selectedViewsForMgmt.length > 0) {
                setCurrentIndex(0);
                setIsColumnMgmtDialogOpen(true);
              }
            }}
            disabled={selectedViewsForMgmt.length === 0}
            style={{
              alignSelf: "center",
              flexShrink: 0,
              padding: "0.75rem 1rem",   // added padding
              marginTop: "0.75rem",      // added margin
              marginBottom: "0.5rem",    // added margin
            }}
          >
            Manage Layouts for Selected Views
          </Button>

          {/* Changes Summary */}
          {changesSummary.length > 0 && (
            <div style={{ 
              marginTop: "0.5rem", 
              padding: "0.75rem", 
              border: "1px solid rgb(51 65 85)", 
              borderRadius: "0.5rem", 
              backgroundColor: "rgb(30 41 59 / 0.5)", 
              overflowY: "auto", 
              maxHeight: isMobile ? "100px" : "120px",
              flexShrink: 0
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <h3 style={{ fontWeight: 600, color: "rgb(226 232 240)", fontSize: isMobile ? "0.875rem" : "1rem" }}>Summary of Changes</h3>
                <Button variant="link" onClick={clearChangesSummary} style={{ padding: 0, height: "auto", color: "rgb(148 163 184)", fontSize: "0.75rem" }}>Clear</Button>
              </div>
              <ul style={{ fontSize: "0.75rem", color: "rgb(203 213 225)", listStyle: "none", paddingLeft: 0, margin: 0 }}>
                {changesSummary.map((item, idx) => (<li key={idx} style={{ marginBottom: "0.25rem" }}>✅ {item}</li>))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedViewsForMgmt.length > 0 && selectedViewsForMgmt[currentIndex] && (
        <ManageColumnsDialog
          isOpen={isColumnMgmtDialogOpen}
          onClose={() => {
            setIsColumnMgmtDialogOpen(false);
            if (currentIndex + 1 < selectedViewsForMgmt.length) {
              setCurrentIndex(currentIndex + 1);
              setIsColumnMgmtDialogOpen(true);
            } else {
              setCurrentIndex(0);
              setSelectedViewsForMgmt([]);
            }
          }}
          allColumns={
            manageableViews.find((v) => v.id === selectedViewsForMgmt[currentIndex])?.columns || []
          }
          apiEndpoint={VIEW_CONFIGS[selectedViewsForMgmt[currentIndex]]?.apiEndpoint}
          visibleColumnKeys={getVisibleColumnKeysForMgmt(selectedViewsForMgmt[currentIndex])}
          viewId={selectedViewsForMgmt[currentIndex]}
          users={allUsers || []}
          onSave={(saveConfig: SaveConfig) => {
            const { viewId, visibleKeys, hiddenKeys, target } = saveConfig;
            const viewTitle = manageableViews.find((v) => v.id === viewId)?.title || viewId;

            if (target.type === "global_guest") {
              const { orderKey, hiddenKey } = getLayoutKeys(viewId, null);
              localStorage.setItem(orderKey, JSON.stringify(visibleKeys));
              localStorage.setItem(hiddenKey, JSON.stringify(hiddenKeys));
              const summaryMsg = `Guest layout for "${viewTitle}" was updated.`;
              updateChangesSummary(summaryMsg); 
              setLayoutVersion(v => v + 1);
              toast.success(summaryMsg);
            } else if (target.type === "specific_users") {
              target.userIds.forEach((userId) => {
                const { orderKey, hiddenKey } = getLayoutKeys(viewId, userId);
                localStorage.setItem(orderKey, JSON.stringify(visibleKeys));
                localStorage.setItem(hiddenKey, JSON.stringify(hiddenKeys));
              });

              const selectedUsers = (allUsers || []).filter((u: any) => target.userIds.includes(u.id));
              const userEmails = selectedUsers.map((u: any) => u.email); 
              let userSummaryText = '';

              if (userEmails.length === 1) {
                userSummaryText = `for ${userEmails[0]}`;
              } else if (userEmails.length > 1 && userEmails.length <= 3) {
                userSummaryText = `for ${userEmails.slice(0, -1).join(', ')} and ${userEmails.slice(-1)}`;
              } else if (userEmails.length > 3) {
                userSummaryText = `for ${userEmails.slice(0, 2).join(', ')} and ${userEmails.length - 2} others`;
              } else {
                userSummaryText = `for ${target.userIds.length} user(s)`;
              }

              const summaryMsg = `Layout for "${viewTitle}" was updated ${userSummaryText}.`;
              updateChangesSummary(summaryMsg);
              setLayoutVersion(v => v + 1);
              toast.success(summaryMsg);
            }
          }}
          onColumnsUpdate={() => {}} 
        />
      )}
    </div>
  );

 // Inside App.tsx -> renderView() function -> case "satsang_dashboard"
case "satsang_dashboard":
  return (
    <div style={{ padding: isMobile ? "0px" : "16px 24px" }}>
      {!isMobile && (
        <h1 style={{ fontSize: "28px", fontWeight: 700, color: "#ffffff", marginBottom: "8px" }}>
          {VIEW_CONFIGS.satsang_dashboard.title}
        </h1>
      )}
      <SatsangDashboard 
        columns={activeColumns} // Pass the managed columns here
        onShowDetails={(item) => handlePushSidebar(item)} 
      />
    </div>
  );

  case "digitalrecordings_gsheet":
    return (
       <GoogleSheetForm 
         config={VIEW_CONFIGS.digitalrecordings_gsheet} 
         userEmail={user?.email}
          
       />
    );
  }

  const config = VIEW_CONFIGS[activeView];
  if (config) {
    if (config.isTimeline) {
      return (
        <EventTimeline
          apiEndpoint={config.apiEndpoint}
          title={config.title}
          onShowDetails={(eventData) =>
            handlePushSidebar({
              type: config.detailsType,
              data: eventData,
              title: "Event Details",
            })
          }
        />
      );
    }
    
    const extraProps = (activeView === "digitalrecordings" || activeView === "digitalrecordings_discard")
      ? {
          groupEnabled: true,
          rowTransformer: (row: any) => {
            const ev = eventsLookup[row.fkEventCode || row.EventCode || row.RecordingEventCode] || null;
            const Yr = row.Yr || (row.SubmittedDate ? new Date(row.SubmittedDate).getFullYear() : ev && (ev.Yr || (ev.FromDate ? new Date(ev.FromDate).getFullYear() : undefined)));
            return { ...row, Yr, EventName: row.EventName || ev?.EventName || "", fkEventCategory: row.fkEventCategory || ev?.fkEventCategory || "", };
          },
        }
      : {};

    return (
      <ClickUpListViewUpdated
          key={activeView}
        title={config.title}
        permissionResource={VIEW_PERMISSION_RESOURCES[activeView] || config.title.trim()}
        viewId={activeView}
        apiEndpoint={config.apiEndpoint}
        idKey={config.idKey}
        keyMap={config.keyMap}
       onRowSelect={config.disableRowClick ? () => {} : (row: any) => handleRowSelect(row, config.detailsType)}
        // Pass the MEMOIZED active columns
        columns={activeColumns}
        views={config.views}
        filterConfigs={[]}
        showAddButton={!!config.isDropdown || !!config.showAddButton}
        initialGroupBy={config.groupBy}
        initialSortBy={config.sortBy}
        initialSortDirection={config.sortDirection}
        initialFilters={initialFilters}
        onViewChange={() => setInitialFilters(undefined)}
        {...extraProps}
      />
    );
  }
  
  return <Dashboard />;
};
  
  const sidebarWidth = 384;
  const cascadeOffset = 24;
  const sidebarContainerWidth = sidebarStack.length > 0 ? sidebarWidth + (sidebarStack.length - 1) * cascadeOffset : 0;

  if (isMobile) {
    return (
      <div className="dark min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-sm border-b border-slate-700 px-4 py-3 flex items-center justify-between shadow-sm">
          <Button variant="ghost" size="sm" onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)} className="p-2 -ml-2 text-white hover:bg-slate-800" >
            <Menu className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold text-white truncate">{VIEW_CONFIGS[activeView]?.title || 'Dashboard'}</h1>
          <div className="w-10"></div>
        </div>
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" onClick={() => setMobileSidebarOpen(false)}>
            <div className="fixed left-0 top-0 h-full w-80 max-w-[90vw] bg-slate-900 shadow-2xl transform transition-transform duration-300 ease-out" onClick={(e) => e.stopPropagation()} style={{ transform: mobileSidebarOpen ? 'translateX(0)' : 'translateX(-100%)' }} >
              <div className="flex items-center justify-between p-4 border-b bg-slate-900 border-slate-700">
                <h2 className="text-lg font-semibold text-white">Navigation</h2>
                <Button variant="ghost" size="sm" onClick={() => setMobileSidebarOpen(false)} className="p-2 text-white hover:bg-slate-800" >
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <div className="h-full overflow-y-auto pb-20">
                <Sidebar 
                    activeView={activeView} 
                    onViewChange={(view) => { setActiveView(view); setMobileSidebarOpen(false); }} 
                    collapsed={false} 
                    onToggleCollapse={() => {}} // Added missing prop
                    isOpen={mobileSidebarOpen} 
                    onClose={() => setMobileSidebarOpen(false)} 
                />
              </div>
            </div>
          </div>
        )}
        <InstallPrompt />
        <ResponsiveLayout>
          <DevelopmentBanner />
          <div key={activeView} className="w-full">{renderView()}</div>
          {sidebarStack.length > 0 && (
            <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm">
              <div className="absolute bottom-0 left-0 right-0 bg-slate-900 rounded-t-xl max-h-[80vh] overflow-hidden animate-slide-up border-t border-slate-700">
                {sidebarStack.map((item, index) => (
                  <DetailsSidebar
                    key={index}
                    isOpen={true}
                    onClose={index === 0 ? handleCloseSidebar : handlePopSidebar}
                    data={item.data}
                    type={item.type}
                    title={item.title}
                    onPushSidebar={handlePushSidebar}
                    zIndex={100 + index}
                    positionOffset={0}
                    sidebarStack={sidebarStack}
                  />
                ))}
              </div>
            </div>
          )}
        </ResponsiveLayout>
        <MobileNavigation activeView={activeView} onViewChange={setActiveView} />
      </div>
    );
  }

  return (
    <div className="dark flex h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
      <Sidebar 
        activeView={activeView} 
        onViewChange={setActiveView} 
        collapsed={sidebarCollapsed} 
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)} 
        isOpen={true} // Added missing prop
        onClose={() => {}} // Added missing prop
      />
      <div className="flex-1 flex overflow-hidden">
        <main className="flex-1 overflow-auto transition-all duration-300 ease-in-out">
          <DevelopmentBanner />
          <div key={activeView}>{renderView()}</div>
        </main>
        <div className="relative transition-all duration-300 ease-in-out flex-shrink-0">
         {sidebarStack.length > 0 && (
  <DetailsSidebar
    isOpen={true}
    onClose={handleCloseSidebar}
    onPopSidebar={handlePopSidebar} // <-- ADD THIS LINE!
    data={sidebarStack[sidebarStack.length - 1].data}
    type={sidebarStack[sidebarStack.length - 1].type}
    title={sidebarStack[sidebarStack.length - 1].title}
    onPushSidebar={handlePushSidebar}
    zIndex={100}
    positionOffset={0}
    sidebarStack={sidebarStack}
  />
)}
        </div>
      </div>
    </div>
  );
}