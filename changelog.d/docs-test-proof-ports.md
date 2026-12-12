### Changed

- The agent guidance for proving Playwright tests names port 3200, so `test-prover` itself refuses
  a run while the port is busy and names it. The proving command no longer checks the port by hand.
