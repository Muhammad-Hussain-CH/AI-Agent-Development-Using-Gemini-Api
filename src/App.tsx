/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChatInterface } from './components/ChatInterface';

export default function App() {
  return (
    <div className="h-screen w-full font-sans selection:bg-indigo-500/30 selection:text-white">
      <ChatInterface />
    </div>
  );
}
