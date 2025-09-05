// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract ProfileRegistry {

    // --- Errors ---
    error ProfileNotFound();
    error NotProfileOwner();

    // --- Events ---
    event ProfileCreated(address indexed owner, string ipfsCID);
    event ProfileUpdated(address indexed owner, string newIpfsCID);

    // --- State ---
    struct Profile {
        address owner;
        string ipfsCID; // Pointer to encrypted data on IPFS
        string[] metadataTags; // Public, searchable tags
    }

    mapping(address => Profile) public profiles;

    // --- Modifiers ---
    modifier onlyProfileOwner() {
        if (profiles[msg.sender].owner != msg.sender) {
            revert NotProfileOwner();
        }
        _;
    }

    // --- Functions ---

    /**
     * @notice Creates a profile for the sender if one doesn't exist.
     */
    function createProfile(string memory _ipfsCID, string[] memory _metadataTags) public {
        // Prevent overwriting an existing profile with this function
        require(profiles[msg.sender].owner == address(0), "Profile already exists, use updateProfile instead.");
        
        profiles[msg.sender] = Profile({
            owner: msg.sender,
            ipfsCID: _ipfsCID,
            metadataTags: _metadataTags
        });
        
        emit ProfileCreated(msg.sender, _ipfsCID);
    }

    /**
     * @notice Updates the sender's existing profile.
     */
    function updateProfile(string memory _ipfsCID, string[] memory _metadataTags) public onlyProfileOwner {
        profiles[msg.sender].ipfsCID = _ipfsCID;
        profiles[msg.sender].metadataTags = _metadataTags;
        
        emit ProfileUpdated(msg.sender, _ipfsCID);
    }
    
    /**
     * @notice Checks if a profile exists for a given address.
     */
    function profileExists(address _user) public view returns (bool) {
        return profiles[_user].owner != address(0);
    }
}
