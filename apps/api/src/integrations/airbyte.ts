/**
 * Airbyte — Data Integration  [MOCK STUB]
 * -----------------------------------------------------------------
 * Would trigger Airbyte connections to sync enterprise sources
 * (Salesforce, HubSpot, Slack, analytics) into the warehouse. The
 * stub returns a fixed set of "synced" connectors.
 *
 * To go live: call the Airbyte API to trigger syncs and poll status.
 */
import { stub } from '../lib/log';

export interface AirbyteConnector {
  name: string;
  type: string;
  status: 'synced' | 'syncing' | 'error';
  records: number;
}

export function syncSources(): AirbyteConnector[] {
  stub('airbyte', 'syncing enterprise connectors');
  return [
    { name: 'Salesforce', type: 'crm', status: 'synced', records: 18432 },
    { name: 'HubSpot', type: 'crm', status: 'synced', records: 9921 },
    { name: 'Slack', type: 'messaging', status: 'synced', records: 4501 },
    { name: 'Google Analytics', type: 'analytics', status: 'synced', records: 73120 },
  ];
}
