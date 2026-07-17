
export const getPersonSidebarIcon = (role: string) => {
    switch (role) {
        case 'Beschuldigter': return { icon: 'person_pin', color: 'text-red-500' };
        case 'Zeuge': return { icon: 'record_voice_over', color: 'text-green-500' };
        case 'Geschädigter': return { icon: 'person_alert', color: 'text-blue-500' };
        default: return { icon: 'person', color: 'text-gray-400' };
    }
};

export const getItemSidebarIcon = (category: string) => {
    switch (category) {
        case 'Fahrzeug': return { icon: 'directions_car', color: 'text-blue-500' };
        case 'Tatmittel': return { icon: 'handyman', color: 'text-orange-500' };
        case 'Diebesgut': return { icon: 'shopping_bag', color: 'text-red-400' };
        default: return { icon: 'work', color: 'text-gray-400' };
    }
};

export const getDocumentSidebarIcon = (type: string) => {
    switch (type) {
        case 'Strafanzeige': return { icon: 'gavel', color: 'text-blue-600' };
        case 'Verkehrsunfallanzeige': return { icon: 'car_crash', color: 'text-orange-600' };
        case 'OWiAnzeige': return { icon: 'description', color: 'text-green-600' };
        default: return { icon: 'article', color: 'text-gray-400' };
    }
};

export const getEventSidebarIcon = (type: string) => {
    switch (type) {
        case 'Straftat': return { icon: 'gavel', color: 'text-red-500' };
        case 'Maßnahme': return { icon: 'local_police', color: 'text-blue-500' };
        case 'Anlass': return { icon: 'event', color: 'text-indigo-500' };
        default: return { icon: 'event_note', color: 'text-gray-400' };
    }
};

export const getWantedSidebarIcon = (riskLevel: string) => {
    switch (riskLevel) {
        case 'Kritisch': return { icon: 'priority_high', color: 'text-red-600' };
        case 'Hoch': return { icon: 'warning', color: 'text-orange-600' };
        default: return { icon: 'person_search', color: 'text-blue-600' };
    }
};
